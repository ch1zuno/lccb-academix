import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Loader2, Check, Ticket, History, Gift, Copy } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';
import { friendlyError, fmtManilaDateTime } from '../lib/ux';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import ErrorBanner from '../components/ui/ErrorBanner';
import api from '../api';

const fmt = (value) => new Intl.NumberFormat('en-US').format(Number(value) || 0);

export default function RewardCatalog({ showToast }) {
  const [rewards, setRewards] = useState(null);
  const [error, setError] = useState(null);
  const [balance, setBalance] = useState(0);
  const [vouchers, setVouchers] = useState([]);
  const [history, setHistory] = useState([]);
  const [tab, setTab] = useState('catalog'); // 'catalog' | 'vouchers' | 'history'
  const [voucher, setVoucher] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [redeemTarget, setRedeemTarget] = useState(null);
  const [filter, setFilter] = useState('All');

  const loadCatalog = () => {
    setError(null);
    api.get('/rewards')
      .then(({ rewards: rows }) => {
        setRewards(rows);
        setBalance(Number(rows[0]?.my_balance ?? 0));
      })
      .catch((e) => setError(friendlyError(e, 'We could not load the rewards catalog. Try again.', { forceGeneric: true })));
    api.get('/wallet')
      .then(({ balance: value, vouchers: vRows, history: hRows }) => {
        setBalance(Number(value) || 0);
        setVouchers(Array.isArray(vRows) ? vRows : []);
        setHistory(Array.isArray(hRows) ? hRows : []);
      })
      .catch(() => {});
  };

  useEffect(loadCatalog, []);

  const categories = ['All', ...new Set((rewards ?? []).map(reward => reward.category))];
  const filteredRewards = filter === 'All' ? (rewards ?? []) : (rewards ?? []).filter(reward => reward.category === filter);

  const executeRedeem = async (item) => {
    setBusyId(item.id);
    setRedeemTarget(null);
    try {
      const res = await api.post(`/rewards/${item.id}/redeem`);
      setBalance(Number(res.balance) || 0);
      setVoucher({ ...item, voucher_code: res.voucher, stock: res.stock });
      setRewards(rows => rows.map(row => (row.id === item.id ? { ...row, stock: res.stock } : row)));
      showToast(`Redeemed ${item.name}. Voucher ${res.voucher}.`, 'success');
    } catch (e) {
      showToast(friendlyError(e, 'Redemption failed. Try again.'), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      showToast(`Copied ${code}`, 'success');
    } catch {
      showToast('Copy not available on this browser.', 'error');
    }
  };

  if (voucher) {
    return (
      <div className="mx-auto w-full max-w-[560px]">
        <div className="section-head">
          <div>
            <h1 className="section-title">Claim voucher</h1>
            <p className="section-subtitle">Show this at the designated counter. You can also retrieve it anytime under My vouchers.</p>
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="panel overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b-2 border-ink bg-gold px-5 py-3 text-ink">
            <span className="text-[13px] font-bold uppercase tracking-[0.02em]">LCCB Academix · claim slip</span>
            <span className="text-[13px] font-semibold">Redeemed</span>
          </div>
          <div className="p-6">
            <p className="text-[13px] font-semibold text-muted-foreground">Voucher code</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <p className="num inline-block border-2 border-ink bg-surface-highlight px-2 py-1 text-[28px] leading-tight tracking-[0.08em] text-ink shadow-[3px_3px_0_var(--color-ink)]">{voucher.voucher_code}</p>
              <Button variant="outline" size="sm" onClick={() => copyCode(voucher.voucher_code)}>
                <Copy className="h-3.5 w-3.5" /> Copy
              </Button>
            </div>

            <div className="mt-6 border-t-2 border-ink pt-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-[20px] font-extrabold tracking-[-0.03em]">{voucher.name}</h2>
                  <p className="mt-1 max-w-[42ch] text-[13px] leading-snug text-muted-foreground">{voucher.description}</p>
                </div>
                <span className="status-pill shrink-0"><span className="status-dot bg-emerald" /> Active</span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 border-t-2 border-ink pt-4">
              <div>
                <p className="text-[13px] text-muted-foreground">Points spent</p>
                <p className="num mt-1 text-[16px]">−{fmt(voucher.cost)} pts</p>
              </div>
              <div className="text-right">
                <p className="text-[13px] text-muted-foreground">Remaining balance</p>
                <p className="num mt-1 text-[16px]">{fmt(balance)} pts</p>
              </div>
            </div>

            <p className="mt-5 flex items-start gap-2 text-[13px] leading-snug text-muted-foreground">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              Present this code to the designated claim counter. It remains saved under My vouchers.
            </p>
          </div>
        </motion.div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <Button variant="ghost" onClick={() => { setVoucher(null); loadCatalog(); }}>Back to catalog</Button>
          <Button variant="outline" size="sm" onClick={() => { setVoucher(null); setTab('vouchers'); loadCatalog(); }}>
            View my vouchers
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="section-head">
        <div>
          <h1 className="section-title">Rewards catalog</h1>
          <p className="section-subtitle">Exchange earned points for campus perks, merchandise, and event passes.</p>
        </div>
        <div className="border-2 border-ink bg-gold px-4 py-2.5 text-right shadow-[3px_3px_0_var(--color-ink)]">
          <p className="text-[13px] font-semibold text-ink/85">Available balance</p>
          <p className="num mt-0.5 text-[24px] leading-tight text-ink">
            {fmt(balance)} <span className="text-[13px] font-semibold text-ink/85">pts</span>
          </p>
        </div>
      </div>

      {/* Top-level view tabs: Catalog / My vouchers / Points history */}
      <div className="tab-strip mb-4 pb-1" role="tablist" aria-label="Rewards views">
        {[
          { id: 'catalog', label: 'Catalog', icon: Gift },
          { id: 'vouchers', label: `My vouchers (${vouchers.length})`, icon: Ticket },
          { id: 'history', label: 'Points history', icon: History },
        ].map(({ id: tabId, label, icon: Icon }) => (
          <button
            key={tabId}
            type="button"
            role="tab"
            aria-selected={tab === tabId}
            onClick={() => setTab(tabId)}
            className={cn(
              'inline-flex min-h-[44px] items-center gap-2 border-2 border-ink px-3.5 text-[13px] font-bold shadow-[2px_2px_0_var(--color-ink)] transition-[background-color,transform]',
              tab === tabId ? 'bg-ink text-paper' : 'bg-paper text-ink hover:-translate-y-0.5 hover:bg-surface-highlight',
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={2} />
            {label}
          </button>
        ))}
      </div>

      {error && (
        <ErrorBanner
          message={error}
          onRetry={loadCatalog}
          className="mb-4"
        />
      )}

      {tab === 'catalog' && (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filter rewards by category">
            {categories.map(category => (
              <button
                key={category}
                type="button"
                aria-pressed={filter === category}
                onClick={() => setFilter(category)}
                className={cn(
                  'min-h-[44px] border-2 border-ink px-3 text-[13px] font-bold shadow-[2px_2px_0_var(--color-ink)] transition-[background-color,transform]',
                  filter === category ? 'bg-gold text-ink' : 'bg-paper text-ink hover:-translate-y-0.5 hover:bg-surface-highlight',
                )}
              >
                {category}
              </button>
            ))}
            <p className="ml-auto text-[13px] text-muted-foreground">Points post after each completed session.</p>
          </div>

          {rewards === null && !error && <div className="panel empty">Reading the catalog…</div>}

          {rewards !== null && !error && filteredRewards.length === 0 && (
            <div className="panel empty">No rewards in this category yet.</div>
          )}

          {filteredRewards.length > 0 && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {filteredRewards.map((item, index) => {
                const canRedeem = balance >= item.cost && item.stock > 0;
                return (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: Math.min(index * 0.03, 0.15) }}
                    className="panel flex flex-col p-5 transition-transform hover:-translate-y-1"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="border-2 border-ink bg-surface-quiet px-1.5 py-0.5 text-[13px] font-semibold text-ink">{item.category}</span>
                      <span className="num border-2 border-ink bg-gold px-1.5 py-0.5 text-[13px] text-ink">{fmt(item.cost)} pts</span>
                    </div>
                    <h2 className="mt-3 font-display text-[19px] font-extrabold leading-tight tracking-[-0.03em]">{item.name}</h2>
                    <p className="mt-1 text-[13px] leading-snug text-muted-foreground">{item.description}</p>

                    <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                      <span className="text-[13px] text-muted-foreground">
                        {item.stock <= 0
                          ? 'Out of stock'
                          : item.stock <= 5
                            ? `Only ${item.stock} left`
                            : `${item.stock} in stock`}
                      </span>
                      <Button
                        variant={canRedeem ? 'default' : 'secondary'}
                        size="sm"
                        disabled={!canRedeem || busyId === item.id}
                        onClick={() => setRedeemTarget(item)}
                      >
                        {busyId === item.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.8} /> : null}
                        {item.stock <= 0 ? 'Out of stock' : canRedeem ? 'Redeem' : `Need ${fmt(item.cost - balance)} pts`}
                      </Button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === 'vouchers' && (
        <div className="panel p-5">
          {vouchers.length === 0 ? (
            <div className="empty">No redeemed vouchers yet. Claim a reward from the catalog to receive a code.</div>
          ) : (
            <div className="divide-y-2 divide-ink/15">
              {vouchers.map((v) => (
                <div key={v.voucher_code} className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="font-display text-[16px] font-bold text-ink">{v.reward}</p>
                    <p className="mt-0.5 text-[12px] text-muted-foreground">
                      Redeemed {fmtManilaDateTime(v.created_at)} · −{fmt(v.points_debited)} pts
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="num border-2 border-ink bg-surface-highlight px-2.5 py-1 text-[14px] font-bold tracking-[0.06em] text-ink">
                      {v.voucher_code}
                    </span>
                    <Button variant="outline" size="sm" onClick={() => copyCode(v.voucher_code)}>
                      <Copy className="h-3.5 w-3.5" /> Copy
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'history' && (
        <div className="panel p-5">
          {history.length === 0 ? (
            <div className="empty">No points activity recorded yet.</div>
          ) : (
            <div className="divide-y border-ink/15">
              {history.map((row, idx) => {
                const amt = Number(row.amount) || 0;
                return (
                  <div key={`${row.created_at}-${idx}`} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold text-ink">{row.description}</p>
                      <p className="mt-0.5 text-[12px] text-muted-foreground">{fmtManilaDateTime(row.created_at)}</p>
                    </div>
                    <span className={cn('num shrink-0 text-[15px] font-extrabold', amt >= 0 ? 'text-emerald' : 'text-crimson')}>
                      {amt >= 0 ? `+${fmt(amt)}` : `−${fmt(Math.abs(amt))}`} pts
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(redeemTarget)}
        title="Redeem campus reward?"
        description={`Redeem "${redeemTarget?.name}" for ${fmt(redeemTarget?.cost)} points? This will deduct points from your balance and generate a one-time claim voucher.`}
        warning="Points are deducted from the ledger immediately and your code is saved under My vouchers."
        confirmLabel={`Redeem (${fmt(redeemTarget?.cost)} pts)`}
        variant="default"
        busy={Boolean(busyId)}
        onCancel={() => setRedeemTarget(null)}
        onConfirm={() => executeRedeem(redeemTarget)}
      />
    </div>
  );
}
