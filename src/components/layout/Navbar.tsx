import { Link, useLocation } from 'react-router-dom';
import { Upload, Search, BarChart3, Eye, Terminal } from 'lucide-react';
import { useState } from 'react';

const navLinks = [
  { to: '/', label: 'Home', icon: Terminal },
  { to: '/upload', label: 'Upload', icon: Upload },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/visualization', label: 'Visualizer', icon: Eye },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
];

export function Navbar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50 rounded-2xl border border-pink-500/15 bg-white/5 backdrop-blur-xl shadow-lg shadow-pink-500/5">
      <div className="px-6">
        <div className="flex items-center gap-6 h-12">
          <Link to="/" className="flex items-center gap-2 font-mono text-sm">
            <span className="text-pink-400">$</span>
            <span className="text-white font-semibold">kmp-mini</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-mono text-xs transition-colors ${
                  isActive(to)
                    ? 'text-pink-400 bg-pink-500/10 border border-pink-500/20'
                    : 'text-[#8b949e] hover:text-pink-300 hover:bg-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </Link>
            ))}
          </div>

          <button
            type="button"
            className="md:hidden p-2 text-[#8b949e] hover:text-white"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 px-4 py-2 space-y-1">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2 px-3 py-2 rounded-md font-mono text-sm ${
                isActive(to) ? 'text-pink-400 bg-pink-500/10' : 'text-[#8b949e]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
