import React from 'react';
import { LucideIcon } from 'lucide-react';

interface SummaryCardProps {
  label: string;
  value: string;
  subtitle?: string;
  icon?: LucideIcon;
  isPrimary?: boolean; // For Money Left metric
  accentColor?: 'emerald' | 'charcoal' | 'subtle';
  action?: React.ReactNode;
  badgeText?: string;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({
  label,
  value,
  subtitle,
  icon: Icon,
  isPrimary = false,
  accentColor = 'subtle',
  action,
  badgeText,
}) => {
  return (
    <div
      className={`relative p-5 sm:p-6 rounded-2xl transition-all duration-200 ${
        isPrimary
          ? 'bg-surface border-2 border-emerald-500/30 shadow-subtle'
          : 'bg-surface border border-border shadow-subtle hover:border-charcoal-300/40'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {Icon && (
            <div
              className={`p-1.5 rounded-lg ${
                isPrimary
                  ? 'bg-emerald-50 text-emerald-600'
                  : 'bg-subtle text-charcoal-500'
              }`}
            >
              <Icon className="w-4 h-4" />
            </div>
          )}
          <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
            {label}
          </span>
        </div>
        {action && <div>{action}</div>}
        {badgeText && (
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
            {badgeText}
          </span>
        )}
      </div>

      <div className="mt-1 flex items-baseline justify-between">
        <h3
          className={`font-semibold tracking-tight ${
            isPrimary
              ? 'text-3xl sm:text-4xl text-charcoal-900'
              : 'text-2xl sm:text-3xl text-charcoal-900'
          }`}
        >
          {value}
        </h3>
      </div>

      {subtitle && (
        <p className="mt-2 text-xs text-charcoal-500 font-normal leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};
