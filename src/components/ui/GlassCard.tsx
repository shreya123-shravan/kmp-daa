import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
  onClick?: () => void;
}

export function GlassCard({ children, className = '', hover = true, glow = false, onClick }: GlassCardProps) {
  return (
    <motion.div
      onClick={onClick}
      className={`
        relative backdrop-blur-xl rounded-2xl
        bg-pink-500/[0.03]
        border border-pink-500/10
        shadow-lg shadow-pink-500/5
        ${hover ? 'hover:border-pink-500/25 hover:shadow-xl hover:shadow-pink-500/10' : ''}
        ${glow ? 'hover:shadow-[0_0_30px_rgba(236,72,153,0.15)]' : ''}
        ${onClick ? 'cursor-pointer' : ''}
        transition-all duration-300
        ${className}
      `}
      whileHover={hover ? { y: -2, scale: 1.01 } : undefined}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
}
