import { useState, useMemo, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Textarea } from '../components/ui/Input';
import { ProgressBar } from '../components/ui/ProgressBar';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { detectPlagiarism } from '../lib/algorithms';
import type { PlagiarismMatch } from '../lib/algorithms';
import { Shield, FileText } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';

export function PlagiarismPage() {
  const location = useLocation();
  const [textA, setTextA] = useState('');
  const [textB, setTextB] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<{
    matches: PlagiarismMatch[];
    score: number;
    kmpMetrics: { comparisons: number; executionTimeMs: number };
  } | null>(null);

  useEffect(() => {
    if (location.state?.textA) setTextA(location.state.textA);
    else if (location.state?.text) setTextA(location.state.text);
  }, [location.state]);

  const handleAnalyze = () => {
    if (!textA || !textB) return;
    setAnalyzing(true);
    setTimeout(() => {
      const r = detectPlagiarism(textA, textB);
      setResult(r);
      setAnalyzing(false);
    }, 200);
  };

  const scoreColor = result
    ? result.score < 20 ? 'text-emerald-500'
      : result.score < 50 ? 'text-amber-500'
      : 'text-red-500'
    : '';

  const scoreVariant = result
    ? result.score < 20 ? 'success' as const
      : result.score < 50 ? 'warning' as const
      : 'danger' as const
    : 'default' as const;

  const highlightedA = useMemo(() => {
    if (!result) return [];
    const exactPositions = result.matches.filter(m => m.type === 'exact').map(m => m.positionA);
    const partialPositions = result.matches.filter(m => m.type === 'partial').map(m => m.positionA);
    const allPositions = [...exactPositions, ...partialPositions];
    if (allPositions.length === 0) return [{ text: textA, isHighlight: false, type: 'none' as const }];
    return textA.split('').map((char, i) => ({
      text: char,
      isHighlight: allPositions.some(pos => i >= pos && i < pos + (result.matches.find(m => m.positionA === pos)?.length || 0)),
      type: exactPositions.some(pos => i >= pos && i < pos + (result.matches.find(m => m.positionA === pos && m.type === 'exact')?.length || 0)) ? 'exact' as const : 'partial' as const,
    }));
  }, [result, textA]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <PageHeader
          command="./plagiarism --kmp"
          title="Plagiarism Detection"
          description="Compare two documents; matching uses KMP from src/lib/kmp.ts."
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <GlassCard className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-4 h-4 text-blue-500" />
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Document A</h3>
            </div>
            <Textarea
              placeholder="Paste the first document here..."
              value={textA}
              onChange={(e) => setTextA(e.target.value)}
              className="min-h-[250px]"
            />
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-4 h-4 text-cyan-500" />
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Document B</h3>
            </div>
            <Textarea
              placeholder="Paste the second document here..."
              value={textB}
              onChange={(e) => setTextB(e.target.value)}
              className="min-h-[250px]"
            />
          </GlassCard>
        </div>

        <div className="flex justify-center mb-8">
          <Button variant="primary" size="lg" onClick={handleAnalyze} disabled={!textA || !textB} loading={analyzing} icon={<Shield className="w-5 h-5" />}>
            Analyze for Plagiarism
          </Button>
        </div>

        <AnimatePresence>
          {result && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <GlassCard className="p-8 mb-6" glow>
                <div className="flex flex-col sm:flex-row items-center gap-8">
                  <div className="text-center">
                    <div className={`text-5xl font-bold ${scoreColor} mb-2`}>
                      <AnimatedCounter value={result.score} decimals={1} suffix="%" />
                    </div>
                    <Badge variant={scoreVariant}>
                      {result.score < 20 ? 'Low Similarity' : result.score < 50 ? 'Moderate Similarity' : 'High Similarity'}
                    </Badge>
                  </div>
                  <div className="flex-1 space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-500 dark:text-gray-400">Plagiarism Score</span>
                        <span className={`font-mono ${scoreColor}`}>{result.score.toFixed(1)}%</span>
                      </div>
                      <ProgressBar
                        value={result.score}
                        color={result.score < 20 ? 'from-emerald-600 to-teal-500' : result.score < 50 ? 'from-amber-500 to-orange-500' : 'from-red-600 to-rose-500'}
                      />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                      <div>
                        <p className="text-lg font-bold text-gray-900 dark:text-white">{result.matches.filter(m => m.type === 'exact').length}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Exact Matches</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-gray-900 dark:text-white">{result.matches.filter(m => m.type === 'partial').length}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Partial Matches</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-blue-500">{result.kmpMetrics.comparisons.toLocaleString()}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">KMP Comparisons</p>
                      </div>
                    </div>
                  </div>
                </div>
              </GlassCard>

              {result.matches.length > 0 && (
                <GlassCard className="p-6 mb-6">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Matched Sections</h3>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto">
                    {result.matches.slice(0, 20).map((match, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                        <Badge variant={match.type === 'exact' ? 'danger' : 'warning'}>
                          {match.type === 'exact' ? 'Exact' : 'Partial'}
                        </Badge>
                        <p className="text-sm text-gray-700 dark:text-gray-300 flex-1">"{match.text}"</p>
                        <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">{match.length} chars</span>
                      </div>
                    ))}
                    {result.matches.length > 20 && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                        Showing 20 of {result.matches.length} matches
                      </p>
                    )}
                  </div>
                </GlassCard>
              )}

              <GlassCard className="p-6">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Document A - Highlighted</h3>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 max-h-[300px] overflow-y-auto text-sm leading-relaxed">
                  {highlightedA.map((segment, i) => (
                    <span
                      key={i}
                      className={
                        segment.isHighlight && segment.type === 'exact'
                          ? 'bg-red-500/20 text-red-300 border-b-2 border-red-500/50 px-0.5 rounded'
                          : segment.isHighlight && segment.type === 'partial'
                          ? 'bg-amber-500/20 text-amber-300 border-b-2 border-amber-500/50 px-0.5 rounded'
                          : 'text-gray-600 dark:text-gray-400'
                      }
                    >
                      {segment.text}
                    </span>
                  ))}
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <span className="w-3 h-3 rounded bg-red-500/20 border border-red-500/50" /> Exact Match
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <span className="w-3 h-3 rounded bg-amber-500/20 border border-amber-500/50" /> Partial Match
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
