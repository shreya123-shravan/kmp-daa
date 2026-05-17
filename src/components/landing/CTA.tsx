import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '../ui/Button';
import { ArrowRight } from 'lucide-react';

export function CTA() {
  return (
    <section className="py-24 px-4 relative">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full bg-blue-500/10 blur-[120px]" />
      </div>
      <motion.div
        className="max-w-3xl mx-auto text-center relative"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Ready to Detect Plagiarism
          <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent"> Smarter?</span>
        </h2>
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-xl mx-auto">
          Join thousands of researchers and students using AI-powered document analysis with KMP algorithm at its core.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to="/upload">
            <Button variant="primary" size="lg" icon={<ArrowRight className="w-5 h-5" />}>
              Get Started
            </Button>
          </Link>
          <Link to="/search">
            <Button variant="secondary" size="lg">
              Try Demo
            </Button>
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
