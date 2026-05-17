import { useState, useMemo, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input, Textarea } from '../components/ui/Input';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { buildPrefixTable, highlightMatches, kmpSearch } from '../lib/algorithms';
import type { KMPResult } from '../lib/kmp';
import { Search } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';

export function SearchPage() {
  const location = useLocation();
  const [text, setText] = useState('');
  const [pattern, setPattern] = useState('');
  const [result, setResult] = useState<KMPResult | null>(null);
  const [showPrefixTable, setShowPrefixTable] = useState(false);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (location.state?.text) {
      setText(location.state.text);
    }
  }, [location.state]);

  const handleSearch = () => {
    if (!text || !pattern) return;
    setSearching(true);
    setTimeout(() => {
      setResult(kmpSearch(text, pattern, true));
      setSearching(false);
    }, 100);
  };

  const prefixTable = useMemo(() => {
    if (!pattern) return [];
    return buildPrefixTable(pattern);
  }, [pattern]);

  const highlightedText = useMemo(() => {
    if (!result?.matchPositions.length || !text || !pattern) return [];
    return highlightMatches(text, result.matchPositions, pattern.length);
  }, [result, text, pattern]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <PageHeader
          command="./search --algorithm kmp"
          title="KMP Pattern Search"
          description="Find patterns in document text using the KMP algorithm (src/lib/kmp.ts)."
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <GlassCard className="p-6">
              <Textarea
                label="Document Text"
                placeholder="Paste or type the text to search in..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-[200px]"
              />
              <div className="mt-4">
                <Input
                  label="Search Pattern"
                  placeholder="Enter keyword, phrase, or paragraph..."
                  value={pattern}
                  onChange={(e) => setPattern(e.target.value)}
                />
              </div>
              <div className="mt-4 flex items-center gap-3">
                <Button variant="primary" onClick={handleSearch} disabled={!text || !pattern} loading={searching} icon={<Search className="w-4 h-4" />}>
                  Search with KMP
                </Button>
                {pattern && (
                  <Button variant="ghost" size="sm" onClick={() => setShowPrefixTable(!showPrefixTable)}>
                    {showPrefixTable ? 'Hide' : 'Show'} Prefix Table
                  </Button>
                )}
              </div>
            </GlassCard>

            <AnimatePresence>
              {showPrefixTable && prefixTable.length > 0 && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  <GlassCard className="p-6">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">LPS (Prefix) Table</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr>
                            <th className="text-left text-gray-500 dark:text-gray-400 pb-2 pr-4">Index</th>
                            {prefixTable.map((_, i) => (
                              <th key={i} className="text-center text-gray-500 dark:text-gray-400 pb-2 px-1 font-mono">{i}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="text-gray-500 dark:text-gray-400 pr-4">Char</td>
                            {pattern.split('').map((c, i) => (
                              <td key={i} className="text-center font-mono text-blue-400 px-1">{c}</td>
                            ))}
                          </tr>
                          <tr>
                            <td className="text-gray-500 dark:text-gray-400 pr-4">LPS</td>
                            {prefixTable.map((v, i) => (
                              <td key={i} className="text-center font-mono text-cyan-400 px-1 font-bold">{v}</td>
                            ))}
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </GlassCard>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="space-y-4">
            {result && (
              <>
                <GlassCard className="p-6" glow>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">KMP Results</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="text-center space-y-2">
                      <p className="text-xs font-semibold text-blue-500">Matches</p>
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        <AnimatedCounter value={result.matches} />
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">pattern hits</p>
                    </div>
                    <div className="text-center space-y-2">
                      <p className="text-xs font-semibold text-cyan-500">Comparisons</p>
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        <AnimatedCounter value={result.comparisons} />
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">character checks</p>
                    </div>
                    <div className="text-center space-y-2">
                      <p className="text-xs font-semibold text-emerald-500">Time</p>
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {result.executionTimeMs.toFixed(3)}ms
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">runtime</p>
                    </div>
                  </div>

                  <div className="mt-6 overflow-x-auto rounded-xl border border-white/10 bg-white/5">
                    <table className="min-w-full text-sm">
                      <thead>
                        <tr className="text-left text-gray-500 dark:text-gray-400">
                          <th className="px-4 py-3 font-medium">Metric</th>
                          <th className="px-4 py-3 font-medium">Best Case</th>
                          <th className="px-4 py-3 font-medium">Average Case</th>
                          <th className="px-4 py-3 font-medium">Worst Case</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-t border-white/10">
                          <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Time Complexity</td>
                          <td className="px-4 py-3 text-blue-500 font-mono">O(n + m)</td>
                          <td className="px-4 py-3 text-cyan-500 font-mono">O(n + m)</td>
                          <td className="px-4 py-3 text-emerald-500 font-mono">O(n + m)</td>
                        </tr>
                        <tr className="border-t border-white/10">
                          <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Space Complexity</td>
                          <td className="px-4 py-3 text-blue-500 font-mono">O(m)</td>
                          <td className="px-4 py-3 text-cyan-500 font-mono">O(m)</td>
                          <td className="px-4 py-3 text-emerald-500 font-mono">O(m)</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </GlassCard>

                {highlightedText.length > 0 && (
                  <GlassCard className="p-6">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Match Highlighting</h3>
                    <div className="p-4 rounded-xl bg-white/5 border border-white/10 max-h-[300px] overflow-y-auto text-sm leading-relaxed">
                      {highlightedText.map((segment, i) => (
                        <span
                          key={i}
                          className={segment.isHighlight
                            ? 'bg-blue-500/20 text-blue-300 border-b-2 border-blue-500/50 px-0.5 rounded'
                            : 'text-gray-600 dark:text-gray-400'
                          }
                        >
                          {segment.text}
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <Badge variant="info">{result.matches} matches found</Badge>
                      <Badge variant="success">O(n+m) complexity</Badge>
                    </div>
                  </GlassCard>
                )}
              </>
            )}

            {!result && !searching && (
              <GlassCard className="p-12 text-center">
                <Search className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400">Enter text and a pattern to start searching</p>
              </GlassCard>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
