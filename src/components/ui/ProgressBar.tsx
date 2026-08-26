import React from 'react';

interface ProgressBarProps {
  value: number; // 0 to 100
  status?: 'safe' | 'near_limit' | 'over_budget' | 'neutral';
  height?: string;
  showPercentage?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  status = 'neutral',
  height = 'h-2',
  showPercentage = false,
}) => {
  const percentage = Math.min(100, Math.max(0, value));

  let barColor = 'bg-charcoal-900';
  if (status === 'safe') {
    barColor = 'bg-emerald-600';
  } else if (status === 'near_limit') {
    barColor = 'bg-amber-600';
  } else if (status === 'over_budget') {
    barColor = 'bg-rose-600';
  }

  return (
    <div className="w-full">
      <div className={`w-full bg-subtle rounded-full overflow-hidden ${height}`}>
        <div
          className={`${barColor} ${height} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showPercentage && (
        <div className="flex justify-between items-center mt-1.5 text-xs text-charcoal-400 font-medium">
          <span>Progress</span>
          <span>{percentage}%</span>
        </div>
      )}
    </div>
  );
};
