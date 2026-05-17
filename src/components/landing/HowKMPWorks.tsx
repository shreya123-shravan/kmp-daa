import { motion } from 'framer-motion';
import { useState, useEffect, useMemo } from 'react';
import { Button } from '../ui/Button';
import { Play, Pause, RotateCcw, ChevronRight } from 'lucide-react';
import { buildPrefixTable } from '../../lib/kmp';
import { TerminalShell } from '../layout/TerminalShell';

export function HowKMPWorks() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const text = 'ABABDABACDABABCABAB';
  const pattern = 'ABABCABAB';
  const lps = useMemo(() => buildPrefixTable(pattern), []);

  const steps = [
    { title: 'Build the LPS Table', desc: 'The LPS (Longest Proper Prefix which is also Suffix) table tells us how far to jump back in the pattern after a mismatch.', highlight: 'lps' as const },
    { title: 'Start Matching', desc: 'Compare pattern characters against text from left to right. Both pointers advance on a match.', highlight: 'match' as const },
    { title: 'Mismatch Occurs', desc: 'When a mismatch happens, instead of restarting from the beginning, we use the LPS table to skip ahead.', highlight: 'mismatch' as const },
    { title: 'Jump Using LPS', desc: 'The LPS value tells us the longest prefix that is also a suffix, so we can skip redundant comparisons.', highlight: 'jump' as const },
    { title: 'Pattern Found!', desc: 'When all pattern characters match, we found an occurrence. Record the position and continue searching.', highlight: 'found' as const },
  ];

  const currentStep = steps[step];

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setStep(s => (s + 1) % steps.length);
    }, 2500);
    return () => clearInterval(timer);
  }, [playing, steps.length]);

  const cellClass = (active: boolean) =>
    active
      ? 'bg-pink-500/20 text-pink-300 border border-pink-500/40'
      : 'bg-[#1a0f1a] text-[#a08090] border border-pink-500/10';

  return (
    <section className="py-10 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl sm:text-4xl font-bold text-white font-mono">
            How KMP <span className="text-pink-400">Works</span>
          </h1>
          <p className="mt-3 text-pink-300/50 font-mono text-sm">
            Step-by-step visualization of the KMP pattern matching algorithm
          </p>
        </motion.div>

        <TerminalShell title="~/kmp/visualizer — how-it-works">
          <div className="mb-6">
            <p className="text-[10px] text-pink-300/40 mb-2 uppercase tracking-widest">Text</p>
            <div className="flex gap-1 flex-wrap">
              {text.split('').map((char, i) => (
                <div
                  key={i}
                  className={`w-8 h-8 flex items-center justify-center rounded-md text-xs font-mono font-medium transition-all duration-300 ${cellClass(
                    (currentStep.highlight === 'found' && i >= 10 && i < 10 + pattern.length) ||
                    (currentStep.highlight === 'match' && i < 4) ||
                    (currentStep.highlight === 'mismatch' && i === 4)
                  )}`}
                >
                  {char}
                </div>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <p className="text-[10px] text-pink-300/40 mb-2 uppercase tracking-widest">Pattern</p>
            <div className="flex gap-1 flex-wrap">
              {pattern.split('').map((char, i) => (
                <div
                  key={i}
                  className={`w-8 h-8 flex items-center justify-center rounded-md text-xs font-mono font-medium transition-all duration-300 ${cellClass(
                    (currentStep.highlight === 'match' && i < 4) ||
                    (currentStep.highlight === 'mismatch' && i === 4) ||
                    (currentStep.highlight === 'jump' && i < 2)
                  )}`}
                >
                  {char}
                </div>
              ))}
            </div>
          </div>

          <div className="mb-8">
            <p className="text-[10px] text-pink-300/40 mb-2 uppercase tracking-widest">LPS (Prefix) Table</p>
            <div className="flex gap-1 flex-wrap">
              {lps.map((val, i) => (
                <div
                  key={i}
                  className={`w-8 h-8 flex items-center justify-center rounded-md text-xs font-mono font-semibold transition-all duration-300 ${
                    currentStep.highlight === 'lps'
                      ? 'bg-pink-500/20 text-pink-300 border border-pink-500/40'
                      : 'bg-[#1a0f1a] text-[#a08090] border border-pink-500/10'
                  }`}
                >
                  {val}
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-[#1a0f1a] border border-pink-500/15 mb-6">
            <span className="text-[10px] font-mono font-medium text-pink-400 uppercase tracking-wider">
              Step {step + 1}/{steps.length}
            </span>
            <h4 className="text-base font-semibold text-white mt-2 mb-1 font-mono">{currentStep.title}</h4>
            <p className="text-sm text-pink-200/50 font-mono leading-relaxed">{currentStep.desc}</p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <Button
              variant="secondary"
              size="sm"
              icon={playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              onClick={() => setPlaying(p => !p)}
            >
              {playing ? 'Pause' : 'Play'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              icon={<RotateCcw className="w-4 h-4" />}
              onClick={() => { setStep(0); setPlaying(false); }}
            >
              Reset
            </Button>
            <div className="flex-1" />
            <Button
              variant="ghost"
              size="sm"
              icon={<ChevronRight className="w-4 h-4" />}
              onClick={() => setStep(s => Math.min(s + 1, steps.length - 1))}
            >
              Next
            </Button>
          </div>
        </TerminalShell>
      </div>
    </section>
  );
}
