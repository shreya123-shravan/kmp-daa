import { motion } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard';
import { Search, Shield, Brain, BarChart3, Upload, Eye } from 'lucide-react';

const features = [
  {
    icon: Search,
    title: 'KMP Pattern Search',
    description: 'Lightning-fast keyword and phrase search using the Knuth-Morris-Pratt algorithm with O(n+m) time complexity.',
    color: 'from-blue-600 to-cyan-500',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/20',
  },
  {
    icon: Shield,
    title: 'Plagiarism Detection',
    description: 'Compare documents and detect exact matches, partial matches, and paraphrased content with color-coded results.',
    color: 'from-emerald-600 to-teal-500',
    bgColor: 'bg-emerald-500/10',
    borderColor: 'border-emerald-500/20',
  },
  {
    icon: Brain,
    title: 'AI Semantic Analysis',
    description: 'Detect paraphrased plagiarism, summarize documents, and identify AI-generated content patterns using advanced AI.',
    color: 'from-amber-500 to-orange-500',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/20',
  },
  {
    icon: BarChart3,
    title: 'Algorithm Analytics',
    description: 'Real-time performance metrics for KMP with animated charts and visualizations.',
    color: 'from-rose-500 to-pink-500',
    bgColor: 'bg-rose-500/10',
    borderColor: 'border-rose-500/20',
  },
  {
    icon: Upload,
    title: 'Document Upload',
    description: 'Upload PDF, DOCX, or TXT files with instant text extraction, preview, and progress tracking.',
    color: 'from-violet-500 to-purple-500',
    bgColor: 'bg-violet-500/10',
    borderColor: 'border-violet-500/20',
  },
  {
    icon: Eye,
    title: 'KMP Visualizer',
    description: 'Interactive step-by-step visualization of the KMP algorithm with prefix table generation and pattern matching animation.',
    color: 'from-cyan-500 to-sky-500',
    bgColor: 'bg-cyan-500/10',
    borderColor: 'border-cyan-500/20',
  },
];

export function Features() {
  return (
    <section className="py-24 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
            Everything You Need to
            <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent"> Analyze Documents</span>
          </h2>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            A complete suite of algorithm-powered tools for plagiarism detection, pattern matching, and document intelligence.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <GlassCard hover glow className="p-6 h-full">
                <div className={`w-12 h-12 rounded-xl ${feature.bgColor} border ${feature.borderColor} flex items-center justify-center mb-4`}>
                  <feature.icon className={`w-6 h-6 bg-gradient-to-r ${feature.color} bg-clip-text`} style={{ color: 'inherit' }} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{feature.description}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
