import { WebSocketServer } from 'ws';
import { authenticateRequest } from '../middleware/auth.js';
import { verifyRoomMembership } from './room-membership.js';
import { audit } from './audit.js';
import { registerWsBroadcaster, recordRoomPresence, clearRoomPresence } from './realtimeEvents.js';
import { config } from '../config.js';

/**
 * Lightweight native WebSocket realtime server for peer tutoring rooms.
 * Authenticates every socket via the HttpOnly session cookie / Bearer JWT and
 * authorizes every room subscription against PostgreSQL session membership.
 * Canonicalizes room tracking & presence by session UUID while echoing each
 * client's subscribed alias (UUID or session_code) so clients stay in sync.
 */
export function setupWebSocketServer(httpServer) {
  const wss = new WebSocketServer({
    server: httpServer,
    path: '/realtime-ws',
    maxPayload: 64 * 1024,
    verifyClient: ({ origin, req }, done) => {
      if (!origin || !config.isProd) return done(true);
      try {
        const host = req.headers.host;
        const allowed = new Set(config.frontendOrigins);
        if (host) {
          allowed.add(`https://${host}`);
          allowed.add(`http://${host}`);
        }
        return done(allowed.has(origin), 403, 'Forbidden origin');
      } catch {
        return done(false, 403, 'Forbidden origin');
      }
    },
  });

  // Map of canonicalRoomId (session UUID) -> Set of ws clients
  const rooms = new Map();

  function broadcastPresence(canonicalId) {
    const clients = rooms.get(canonicalId);
    if (!clients) return;

    const seen = new Map();
    for (const client of clients) {
      if (client.user && !seen.has(client.user.id)) {
        seen.set(client.user.id, {
          id: client.user.id,
          name: client.user.name || 'Participant',
          role: client.user.role === 'learner' ? 'student' : client.user.role,
          online: true,
        });
      }
    }
    const presenceList = [...seen.values()];
    recordRoomPresence(canonicalId, presenceList);

    for (const client of clients) {
      if (client.readyState === 1 /* OPEN */) {
        const alias = client.roomAliases?.get(canonicalId) || canonicalId;
        client.send(JSON.stringify({
          type: 'presence',
          roomId: alias,
          presence: presenceList,
        }));
      }
    }
  }

  registerWsBroadcaster((targetRoomKey, event) => {
    const clients = rooms.get(targetRoomKey);
    if (!clients) return;
    for (const client of clients) {
      if (client.readyState === 1 /* OPEN */) {
        const alias = client.roomAliases?.get(targetRoomKey) || targetRoomKey;
        client.send(JSON.stringify({ ...event, roomId: alias }));
      }
    }
  });

  wss.on('connection', (ws, req) => {
    ws.isAlive = true;
    ws.rooms = new Set(); // Set<canonicalId>
    ws.roomAliases = new Map(); // canonicalId -> client-supplied roomId
    ws.aliasToCanonical = new Map(); // client-supplied roomId -> canonicalId
    ws.on('pong', () => {
      ws.isAlive = true;
    });

    // Authenticate handshake immediately via HttpOnly cookie or Bearer JWT.
    const authPromise = authenticateRequest(req)
      .then((result) => {
        if (result.error || !result.user) {
          ws.close(4001, 'Unauthorized');
          return null;
        }
        ws.user = result.user;
        return result.user;
      })
      .catch(() => {
        ws.close(4001, 'Unauthorized');
        return null;
      });

    ws.on('message', async (data) => {
      const user = await authPromise;
      if (!user || ws.readyState !== 1) return;

      let msg;
      try {
        msg = JSON.parse(data.toString());
      } catch {
        return;
      }

      const { type } = msg;
      const roomId = typeof msg.roomId === 'string' ? msg.roomId.trim() : '';
      if (!roomId) return;

      if (type === 'subscribe') {
        const check = await verifyRoomMembership(roomId, user.id).catch(() => ({ authorized: false }));
        if (!check.authorized) {
          ws.send(JSON.stringify({ type: 'error', roomId, message: check.message || 'Forbidden' }));
          return;
        }

        const canonicalId = check.session?.id || roomId;

        if (check.isSupervisor) {
          audit({
            actorId: user.id,
            actorRole: user.role,
            action: 'session.supervisor_join',
            entity: 'session',
            entityId: canonicalId,
            detail: { channel: 'websocket', sessionCode: check.session?.session_code },
            ip: req.socket?.remoteAddress || null,
          }).catch(() => {});
        }

        ws.rooms.add(canonicalId);
        ws.roomAliases.set(canonicalId, roomId);
        ws.aliasToCanonical.set(roomId, canonicalId);
        if (!rooms.has(canonicalId)) {
          rooms.set(canonicalId, new Set());
        }
        rooms.get(canonicalId).add(ws);

        ws.send(JSON.stringify({ type: 'subscribed', roomId, status: 'connected' }));
        broadcastPresence(canonicalId);
        return;
      }

      if (type === 'unsubscribe') {
        const canonicalId = ws.aliasToCanonical.get(roomId) || roomId;
        ws.rooms.delete(canonicalId);
        ws.roomAliases.delete(canonicalId);
        ws.aliasToCanonical.delete(roomId);
        const clients = rooms.get(canonicalId);
        if (clients) {
          clients.delete(ws);
          if (clients.size === 0) {
            rooms.delete(canonicalId);
            recordRoomPresence(canonicalId, []);
          } else {
            broadcastPresence(canonicalId);
          }
        }
        return;
      }

      // Broadcast chat, IDE, or WebRTC signaling ONLY to rooms this socket is authorized in.
      if (type === 'chat' || type === 'ide' || type === 'signal') {
        const canonicalId = ws.aliasToCanonical.get(roomId) || roomId;
        if (!ws.rooms.has(canonicalId)) return;
        const clients = rooms.get(canonicalId);
        if (!clients) return;

        for (const client of clients) {
          if (client !== ws && client.readyState === 1 /* OPEN */) {
            const targetAlias = client.roomAliases?.get(canonicalId) || canonicalId;
            const outbound = type === 'chat'
              ? {
                ...msg,
                roomId: targetAlias,
                sender: {
                  id: user.id,
                  name: user.name,
                  role: user.role === 'learner' ? 'student' : user.role,
                },
              }
              : { ...msg, roomId: targetAlias };
            client.send(JSON.stringify(outbound));
          }
        }
      }
    });

    ws.on('close', () => {
      for (const canonicalId of ws.rooms) {
        const clients = rooms.get(canonicalId);
        if (!clients) continue;
        clients.delete(ws);
        if (clients.size === 0) {
          rooms.delete(canonicalId);
          recordRoomPresence(canonicalId, []);
        } else {
          broadcastPresence(canonicalId);
        }
      }
      ws.rooms.clear();
      ws.roomAliases.clear();
      ws.aliasToCanonical.clear();
    });
  });

  // Heartbeat ping interval (unref so graceful shutdown never stalls)
  const pingInterval = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (!ws.isAlive) return ws.terminate();
      ws.isAlive = false;
      ws.ping();
    });
  }, 30000);
  pingInterval.unref?.();

  wss.on('close', () => {
    clearInterval(pingInterval);
  });

  console.log('Realtime WebSocket server mounted at /realtime-ws');
  return wss;
}
