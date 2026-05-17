import type { ReactNode } from 'react';
import { Navbar } from './Navbar';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#e8d5e0] scanlines">
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,_#1a0a1a_0%,_#0a0a0f_70%)]" />
      <Navbar />
      <main className="relative pt-14">{children}</main>
    </div>
  );
}
