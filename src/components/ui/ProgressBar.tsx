import { motion } from 'framer-motion';

interface ProgressBarProps {
  value: number;
  max?: number;
  color?: string;
  label?: string;
  showValue?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function ProgressBar({
  value,
  max = 100,
  color = 'from-pink-600 to-rose-400',
  label,
  showValue = true,
  size = 'md',
}: ProgressBarProps) {
  const percentage = Math.min(100, (value / max) * 100);
  const heights = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-4' };

  return (
    <div className="space-y-1.5">
      {(label || showValue) && (
        <div className="flex justify-between items-center text-sm">
          {label && <span className="text-pink-200/50">{label}</span>}
          {showValue && <span className="font-mono text-white">{percentage.toFixed(1)}%</span>}
        </div>
      )}
      <div className={`w-full ${heights[size]} rounded-full bg-pink-500/10 overflow-hidden`}>
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
