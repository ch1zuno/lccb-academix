import React, { useEffect, useRef } from 'react';
import { cn } from '../../lib/utils';

export default function SubTabs({
  tabs = [],
  value,
  onChange,
  ariaLabel = 'Section views',
  className = '',
}) {
  const stripRef = useRef(null);

  useEffect(() => {
    const activeEl = stripRef.current?.querySelector('[aria-selected="true"]');
    activeEl?.scrollIntoView?.({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [value]);

  const handleKeyDown = (e, index) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const nextIndex = e.key === 'ArrowRight'
      ? (index + 1) % tabs.length
      : (index - 1 + tabs.length) % tabs.length;
    const nextTab = tabs[nextIndex];
    if (nextTab) onChange(nextTab.id);
  };

  return (
    <div
      ref={stripRef}
      role="tablist"
      aria-label={ariaLabel}
      className={cn('tab-strip pb-1', className)}
    >
      {tabs.map((tab, idx) => {
        const active = value === tab.id;
        const Icon = tab.icon;
        const showBadge = tab.badge !== undefined && tab.badge !== null;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              'inline-flex min-h-[44px] items-center gap-2 border-2 border-ink px-3.5 py-1.5 text-[13px] font-bold shadow-[2px_2px_0_var(--color-ink)] transition-[background-color,color,transform] duration-150 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none',
              active
                ? 'bg-ink text-paper'
                : 'bg-paper text-ink hover:bg-surface-highlight',
            )}
          >
            {Icon && <Icon className="h-4 w-4 shrink-0" strokeWidth={2} />}
            <span className="whitespace-nowrap">{tab.label}</span>
            {showBadge && (
              <span
                className={cn(
                  'num grid h-5 min-w-5 place-items-center border px-1 text-[11px] leading-none',
                  active
                    ? 'border-paper/40 bg-gold text-ink'
                    : tab.highlight
                      ? 'border-ink bg-gold text-ink'
                      : 'border-ink/30 bg-surface-quiet text-ink',
                )}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
