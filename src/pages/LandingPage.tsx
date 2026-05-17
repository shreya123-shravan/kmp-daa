import { HowKMPWorks } from '../components/landing/HowKMPWorks';
import { Link } from 'react-router-dom';
import { Upload, Search, BarChart3, Eye } from 'lucide-react';
import TrueFocus from '../components/landing/TrueFocus';
import Aurora from '../components/landing/Aurora';

const quickLinks = [
  { to: '/upload', label: 'Upload', icon: Upload, desc: 'Extract text from documents' },
  { to: '/search', label: 'Search', icon: Search, desc: 'KMP pattern matching' },
  { to: '/analytics', label: 'Analytics', icon: BarChart3, desc: 'Algorithm performance' },
  { to: '/visualization', label: 'Visualizer', icon: Eye, desc: 'Step-by-step KMP' },
];

export function LandingPage() {
  return (
    <div>
      {/* Hero section with Aurora background and TrueFocus heading */}
      <section className="relative min-h-[70vh] flex flex-col items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Aurora
            colorStops={["#EC4899", "#e8e1ed", "#EF4444"]}
            blend={0.5}
            amplitude={1.0}
            speed={0.5}
          />
        </div>
        <div className="relative z-10 flex flex-col items-center gap-6">
          <TrueFocus
            sentence="Plagiarism Detector"
            manualMode={false}
            blurAmount={5}
            borderColor="#EC4899"
            glowColor="rgba(236, 72, 153, 0.6)"
            animationDuration={0.5}
            pauseBetweenAnimations={1}
          />
          <p className="text-[#d1a3b8] font-mono text-sm text-center max-w-md">
            Powered by the KMP algorithm in C • Real-time pattern matching & plagiarism detection
          </p>
          <Link
            to="/upload"
            className="mt-2 px-6 py-2.5 rounded-full bg-pink-500/20 border border-pink-500/40 text-pink-300 font-mono text-sm hover:bg-pink-500/30 transition-colors"
          >
            Get Started
          </Link>
        </div>
      </section>

      <HowKMPWorks />

      <section className="px-4 pb-16 max-w-5xl mx-auto">
        <p className="text-[#6e7681] font-mono text-xs mb-4">
          <span className="text-pink-400">$</span> ls ./tools
        </p>
        <div className="grid sm:grid-cols-2 gap-3">
          {quickLinks.map(({ to, label, icon: Icon, desc }) => (
            <Link
              key={to}
              to={to}
              className="group flex items-start gap-3 p-4 rounded-lg border border-pink-500/20 bg-[#0d1117] hover:border-pink-400/50 hover:bg-pink-500/5 transition-colors"
            >
              <Icon className="w-4 h-4 text-pink-400 mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-mono text-sm text-white group-hover:text-pink-300">{label}</span>
                <p className="font-mono text-xs text-[#6e7681] mt-0.5">{desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <footer className="text-center py-8 border-t border-pink-500/10">
        <p className="text-[#6e7681] font-mono text-sm">Built by <span className="text-pink-400">Shreya.P.Shetty</span></p>
        <p className="text-pink-300/30 font-mono text-xs mt-1">Powered by KMP Algorithm in C</p>
      </footer>
    </div>
  );
}
