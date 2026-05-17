import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { buildPrefixTable, kmpSearch } from '../lib/kmp';
import type { KMPStep as AlgorithmStep } from '../lib/kmp';
import { Play, Pause, SkipForward, RotateCcw } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';

export function VisualizationPage() {
  const [text, setText] = useState('ABABDABACDABABCABAB');
  const [pattern, setPattern] = useState('ABABCABAB');
  const [steps, setSteps] = useState<AlgorithmStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(500);
  const [mode, setMode] = useState<'prefix' | 'search'>('prefix');

  const lps = useMemo(() => buildPrefixTable(pattern), [pattern]);

  const generatePrefixSteps = useCallback(() => {
    const prefixSteps: AlgorithmStep[] = [];
    const lpsArr = new Array(pattern.length).fill(0);
    let len = 0;
    let i = 1;

    prefixSteps.push({
      textIndex: 0,
      patternIndex: 0,
      comparison: 'Initialize LPS table',
      matched: false,
      action: 'LPS[0] = 0 (first character has no proper prefix)',
      prefixTableSnapshot: [...lpsArr],
    });

    while (i < pattern.length) {
      if (pattern[i] === pattern[len]) {
        len++;
        lpsArr[i] = len;
        prefixSteps.push({
          textIndex: i,
          patternIndex: len,
          comparison: `pattern[${i}]="${pattern[i]}" == pattern[${len - 1}]="${pattern[len - 1]}"`,
          matched: true,
          action: `Match! LPS[${i}] = ${len}. Both pointers advance.`,
          prefixTableSnapshot: [...lpsArr],
        });
        i++;
      } else {
        if (len !== 0) {
          prefixSteps.push({
            textIndex: i,
            patternIndex: len,
            comparison: `pattern[${i}]="${pattern[i]}" != pattern[${len}]="${pattern[len]}"`,
            matched: false,
            action: `Mismatch! Fall back: len = LPS[${len - 1}] = ${lpsArr[len - 1]}`,
            prefixTableSnapshot: [...lpsArr],
          });
          len = lpsArr[len - 1];
        } else {
          lpsArr[i] = 0;
          prefixSteps.push({
            textIndex: i,
            patternIndex: 0,
            comparison: `pattern[${i}]="${pattern[i]}" != pattern[0]="${pattern[0]}"`,
            matched: false,
            action: `Mismatch at len=0. LPS[${i}] = 0. Advance i.`,
            prefixTableSnapshot: [...lpsArr],
          });
          i++;
        }
      }
    }

    prefixSteps.push({
      textIndex: pattern.length,
      patternIndex: len,
      comparison: 'LPS table complete',
      matched: true,
      action: `Final LPS table: [${lpsArr.join(', ')}]`,
      prefixTableSnapshot: [...lpsArr],
    });

    return prefixSteps;
  }, [pattern]);

  const generateSearchSteps = useCallback(() => {
    const result = kmpSearch(text, pattern, true);
    return result.steps || [];
  }, [text, pattern]);

  useEffect(() => {
    if (mode === 'prefix') {
      setSteps(generatePrefixSteps());
    } else {
      setSteps(generateSearchSteps());
    }
    setCurrentStep(0);
    setPlaying(false);
  }, [mode, generatePrefixSteps, generateSearchSteps]);

  useEffect(() => {
    if (!playing || currentStep >= steps.length - 1) {
      if (currentStep >= steps.length - 1) setPlaying(false);
      return;
    }

    const timer = setTimeout(() => {
      setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
    }, speed);

    return () => clearTimeout(timer);
  }, [playing, currentStep, steps.length, speed]);

  const step = steps[currentStep];

  const getTextHighlight = (index: number) => {
    if (!step || mode !== 'search') return 'default';
    if (index === step.textIndex) return step.matched ? 'match' : 'mismatch';
    return 'default';
  };

  const getPatternHighlight = (index: number) => {
    if (!step || mode !== 'search') return 'default';
    if (index === step.patternIndex) return step.matched ? 'match' : 'mismatch';
    return 'default';
  };

  const getPrefixHighlight = (index: number) => {
    if (!step || mode !== 'prefix') return 'default';
    if (index === step.textIndex || index === step.patternIndex) return 'active';
    return 'default';
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <PageHeader
          command="./visualize --step"
          title="KMP Algorithm Visualizer"
          description="Interactive step-by-step run of kmpSearch() from src/lib/kmp.ts."
        />

        {/* Controls */}
        <GlassCard className="p-6 mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
            <Input
              label="Text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter text..."
              className="flex-1"
            />
            <Input
              label="Pattern"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="Enter pattern..."
              className="flex-1"
            />
            <div className="flex gap-2">
              <Button
                variant={mode === 'prefix' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setMode('prefix')}
              >
                Prefix Table
              </Button>
              <Button
                variant={mode === 'search' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setMode('search')}
              >
                Search
              </Button>
            </div>
          </div>
        </GlassCard>

        {/* Visualization area */}
        <GlassCard className="p-6 mb-6" glow>
          {/* Text row */}
          {mode === 'search' && (
            <div className="mb-6">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider font-medium">Text</p>
              <div className="flex gap-1 flex-wrap">
                {text.split('').map((char, i) => {
                  const hl = getTextHighlight(i);
                  return (
                    <motion.div
                      key={i}
                      className={`w-8 h-8 flex items-center justify-center rounded text-sm font-mono font-medium border transition-colors duration-200 ${
                        hl === 'match'
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 scale-110'
                          : hl === 'mismatch'
                          ? 'bg-red-500/20 text-red-400 border-red-500/30 scale-110'
                          : 'bg-white/5 text-gray-400 border-white/10'
                      }`}
                      animate={hl !== 'default' ? { scale: [1, 1.15, 1] } : {}}
                      transition={{ duration: 0.3 }}
                    >
                      {char}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Pattern row */}
          <div className="mb-6">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider font-medium">
              {mode === 'prefix' ? 'Pattern (building LPS)' : 'Pattern'}
            </p>
            <div className="flex gap-1 flex-wrap">
              {pattern.split('').map((char, i) => {
                const hl = mode === 'prefix' ? getPrefixHighlight(i) : getPatternHighlight(i);
                return (
                  <motion.div
                    key={i}
                    className={`w-8 h-8 flex items-center justify-center rounded text-sm font-mono font-medium border transition-colors duration-200 ${
                      hl === 'match'
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                        : hl === 'mismatch'
                        ? 'bg-red-500/20 text-red-400 border-red-500/30'
                        : hl === 'active'
                        ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                        : 'bg-white/5 text-gray-400 border-white/10'
                    }`}
                    animate={hl !== 'default' ? { scale: [1, 1.1, 1] } : {}}
                    transition={{ duration: 0.3 }}
                  >
                    {char}
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* LPS Table */}
          <div className="mb-6">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider font-medium">LPS (Prefix) Table</p>
            <div className="flex gap-1 flex-wrap">
              {(step?.prefixTableSnapshot || lps).map((val, i) => {
                const isActive = mode === 'prefix' && step && (i === step.textIndex || i === step.patternIndex);
                return (
                  <motion.div
                    key={i}
                    className={`w-8 h-8 flex items-center justify-center rounded text-sm font-mono font-medium border transition-colors duration-200 ${
                      isActive
                        ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                        : 'bg-white/5 text-gray-400 border-white/10'
                    }`}
                    animate={isActive ? { scale: [1, 1.15, 1] } : {}}
                    transition={{ duration: 0.3 }}
                  >
                    {val}
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Step info */}
          <AnimatePresence mode="wait">
            {step && (
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-4 rounded-xl bg-white/5 border border-white/10 mb-6"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="info">Step {currentStep + 1}/{steps.length}</Badge>
                  <Badge variant={step.matched ? 'success' : 'warning'}>
                    {step.matched ? 'Match' : 'Mismatch'}
                  </Badge>
                </div>
                <p className="text-sm font-mono text-gray-500 dark:text-gray-400 mb-1">{step.comparison}</p>
                <p className="text-sm text-gray-700 dark:text-gray-300">{step.action}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Playback controls */}
          <div className="flex items-center gap-3 flex-wrap">
            <Button
              variant="primary"
              size="sm"
              icon={playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              onClick={() => setPlaying(!playing)}
            >
              {playing ? 'Pause' : 'Play'}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={<SkipForward className="w-4 h-4" />}
              onClick={() => setCurrentStep(Math.min(currentStep + 1, steps.length - 1))}
            >
              Step
            </Button>
            <Button
              variant="ghost"
              size="sm"
              icon={<RotateCcw className="w-4 h-4" />}
              onClick={() => { setCurrentStep(0); setPlaying(false); }}
            >
              Reset
            </Button>
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-xs text-gray-500 dark:text-gray-400">Speed:</span>
              <input
                type="range"
                min="50"
                max="1500"
                step="50"
                value={1550 - speed}
                onChange={(e) => setSpeed(1550 - Number(e.target.value))}
                className="w-24 accent-blue-500"
              />
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-4 w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-500"
              animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
              transition={{ duration: 0.2 }}
            />
          </div>
        </GlassCard>

        {/* Legend */}
        <GlassCard className="p-4">
          <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-500/20 border border-emerald-500/30" /> Match
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-red-500/20 border border-red-500/30" /> Mismatch
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-blue-500/20 border border-blue-500/30" /> Active
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-white/5 border border-white/10" /> Default
            </div>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
