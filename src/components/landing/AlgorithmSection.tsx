import { motion } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard';
import { AnimatedCounter } from '../ui/AnimatedCounter';
import { ArrowRight, TrendingUp, Clock, Cpu } from 'lucide-react';

export function AlgorithmSection() {
  return (
    <section className="py-24 px-4 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-500/[0.02] to-transparent" />
      <div className="max-w-7xl mx-auto relative">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
            Why KMP Matters
          </h2>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            The Knuth-Morris-Pratt algorithm eliminates redundant comparisons using prefix table optimization.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-8 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <GlassCard className="p-8 h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                  <Cpu className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">KMP Search Flow</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Prefix-table driven string matching</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/10">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Time Complexity</span>
                    <span className="font-mono text-blue-500 font-bold">O(n + m)</span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Scans the text once and reuses the LPS table to skip redundant checks</p>
                </div>
                <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/10">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Space Complexity</span>
                    <span className="font-mono text-blue-500 font-bold">O(m)</span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Stores only the prefix table for the current pattern</p>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                  <ArrowRight className="w-4 h-4 text-blue-500" />
                  Jumps forward using the prefix table instead of restarting
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </div>

        {/* Performance comparison stats */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-3 gap-6"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          {[
            { label: 'Faster Execution', value: 85, suffix: '%', icon: Clock, color: 'text-blue-500' },
            { label: 'Fewer Comparisons', value: 92, suffix: '%', icon: Cpu, color: 'text-cyan-500' },
            { label: 'Pattern Skip Rate', value: 78, suffix: '%', icon: TrendingUp, color: 'text-teal-500' },
          ].map(({ label, value, suffix, icon: Icon, color }) => (
            <GlassCard key={label} className="p-6 text-center">
              <Icon className={`w-6 h-6 ${color} mx-auto mb-3`} />
              <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                <AnimatedCounter value={value} suffix={suffix} />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
            </GlassCard>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
