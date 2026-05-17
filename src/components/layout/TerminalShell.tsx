import type { ReactNode } from 'react';

interface TerminalShellProps {
  children: ReactNode;
  title?: string;
  className?: string;
}

export function TerminalShell({ children, title = 'kmp@mini-project', className = '' }: TerminalShellProps) {
  return (
    <div className={`terminal-shell rounded-xl border border-pink-500/20 bg-[#0f0a10] shadow-2xl shadow-pink-500/5 overflow-hidden ${className}`}>
      <div className="flex items-center gap-2 px-4 py-2.5 bg-[#1a0f1a] border-b border-pink-500/10">
        <span className="w-3 h-3 rounded-full bg-pink-400" />
        <span className="w-3 h-3 rounded-full bg-pink-300" />
        <span className="w-3 h-3 rounded-full bg-pink-200" />
        <span className="ml-3 font-mono text-xs text-pink-300/60">{title}</span>
      </div>
      <div className="p-4 sm:p-6">{children}</div>
    </div>
  );
}
