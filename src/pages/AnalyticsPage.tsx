import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { Badge } from '../components/ui/Badge';
import { kmpSearch } from '../lib/algorithms';
import { BarChart3, Clock, Hash, Zap, Activity } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend, AreaChart, Area,
} from 'recharts';

const COLORS = ['#3b82f6'];

export function AnalyticsPage() {
  const [text, setText] = useState('');
  const [pattern, setPattern] = useState('');
  const [results, setResults] = useState<Array<{
    multiplier: number;
    textLen: number;
    patternLen: number;
    kmp: { matches: number; comparisons: number; time: number };
  }>>([]);
  const [benchmarking, setBenchmarking] = useState(false);

  const runBenchmark = () => {
    if (!text || !pattern) return;
    setBenchmarking(true);

    const newResults = [];
    const baseText = text;
    const basePattern = pattern;

    for (let mult = 1; mult <= 5; mult++) {
      const t = baseText.repeat(mult);
      const p = basePattern;
      const comparison = kmpSearch(t, p);
      newResults.push({
        multiplier: mult,
        textLen: t.length,
        patternLen: p.length,
        kmp: {
          matches: comparison.matches,
          comparisons: comparison.comparisons,
          time: comparison.executionTimeMs,
        },
      });
    }

    setResults(newResults);
    setBenchmarking(false);
  };

  const comparisonData = useMemo(() => {
    if (results.length === 0) return [];
    return results.map((r) => ({
      name: `${r.textLen} chars (x${r.multiplier})`,
      KMP: r.kmp.comparisons,
    }));
  }, [results]);

  const timeData = useMemo(() => {
    if (results.length === 0) return [];
    return results.map((r) => ({
      name: `${r.textLen} chars (x${r.multiplier})`,
      KMP: r.kmp.time,
    }));
  }, [results]);

  const latestResult = results[results.length - 1];

  const customTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="backdrop-blur-xl bg-white/10 dark:bg-gray-900/90 border border-white/10 rounded-xl p-3 shadow-xl">
          <p className="text-xs font-medium text-gray-400 mb-2">{label}</p>
          {payload.map((entry: any, i: number) => (
            <p key={i} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value.toLocaleString()}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <PageHeader
          command="./analytics --kmp"
          title="Algorithm Analytics"
          description="Measure KMP performance across growing text sizes."
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <GlassCard className="p-6 lg:col-span-2">
            <Textarea
              label="Benchmark Text"
              placeholder="Enter text for benchmarking (will be multiplied for scaling test)..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="min-h-[120px]"
            />
            <div className="mt-4">
              <Input
                label="Pattern"
                placeholder="Enter pattern to search..."
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
              />
            </div>
            <div className="mt-4">
              <Button variant="primary" onClick={runBenchmark} disabled={!text || !pattern} loading={benchmarking} icon={<Activity className="w-4 h-4" />}>
                Run Benchmark
              </Button>
            </div>
          </GlassCard>

          {/* Quick stats */}
          <GlassCard className="p-6" glow>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Latest Result</h3>
            {latestResult ? (
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Text Length</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    <AnimatedCounter value={latestResult.textLen} />
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div>
                    <p className="text-xs text-emerald-500 font-medium">Matches</p>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">{latestResult.kmp.matches}</p>
                  </div>
                  <div>
                    <p className="text-xs text-blue-500 font-medium">Comparisons</p>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">{latestResult.kmp.comparisons}</p>
                  </div>
                  <div>
                    <p className="text-xs text-cyan-500 font-medium">Pattern Length</p>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">{latestResult.patternLen}</p>
                  </div>
                  <div>
                    <p className="text-xs text-amber-500 font-medium">Execution Time</p>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">{latestResult.kmp.time.toFixed(3)}ms</p>
                  </div>
                </div>
                <div className="text-center">
                  <Badge variant="success">KMP runs in O(n + m)</Badge>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-gray-500 dark:text-gray-400">
                <BarChart3 className="w-8 h-8 mb-2 opacity-50" />
                <p className="text-sm">Run a benchmark to see stats</p>
              </div>
            )}
          </GlassCard>
        </div>

        {/* Charts */}
        {results.length > 0 && (
          <motion.div className="space-y-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Comparisons bar chart */}
            <GlassCard className="p-6">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Hash className="w-4 h-4 text-blue-500" />
                Comparisons by Text Size
              </h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={comparisonData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} />
                    <Tooltip content={customTooltip} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="KMP" fill={COLORS[0]} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            <div className="grid grid-cols-1 gap-6">
              {/* Execution time line chart */}
              <GlassCard className="p-6">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-cyan-500" />
                  Execution Time (ms)
                </h3>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={timeData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                      <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} />
                      <Tooltip content={customTooltip} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Area type="monotone" dataKey="KMP" stroke={COLORS[0]} fill={COLORS[0]} fillOpacity={0.1} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </GlassCard>
            </div>

            {/* Complexity explanation */}
            <GlassCard className="p-6">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500" />
                Time Complexity Analysis
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { name: 'KMP', best: 'O(n+m)', average: 'O(n+m)', worst: 'O(n+m)', color: 'text-blue-500', bg: 'bg-blue-500/5 border-blue-500/10' },
                  { name: 'Space', best: 'O(m)', average: 'O(m)', worst: 'O(m)', color: 'text-cyan-500', bg: 'bg-cyan-500/5 border-cyan-500/10' },
                ].map(({ name, best, average, worst, color, bg }) => (
                  <div key={name} className={`p-4 rounded-xl ${bg} border`}>
                    <p className={`text-sm font-semibold ${color} mb-2`}>{name}</p>
                    <div className="space-y-1 text-xs text-gray-600 dark:text-gray-400">
                      <p>Best Case: <span className="font-mono font-bold text-gray-900 dark:text-white">{best}</span></p>
                      <p>Average Case: <span className="font-mono font-bold text-gray-900 dark:text-white">{average}</span></p>
                      <p>Worst Case: <span className="font-mono font-bold text-gray-900 dark:text-white">{worst}</span></p>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
