import { motion } from 'framer-motion';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { useDocuments } from '../hooks/useDocuments';
import { FileText, Search, Shield, Brain, Clock, Trash2, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function DashboardPage() {
  const { documents, removeDocument } = useDocuments();
  const navigate = useNavigate();

  const totalSize = documents.reduce((s, d) => s + d.fileSize, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">Your uploaded documents and quick actions</p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Documents', value: documents.length, icon: FileText, color: 'text-blue-500' },
            { label: 'Total Size', value: Math.round(totalSize / 1024), icon: Eye, color: 'text-cyan-500' },
            { label: 'Total Chars', value: documents.reduce((s, d) => s + d.content.length, 0), icon: Search, color: 'text-amber-500' },
          ].map(({ label, value, icon: Icon, color }) => (
            <GlassCard key={label} className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    <AnimatedCounter value={value} />
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>

        {documents.length === 0 ? (
          <GlassCard className="p-12 text-center">
            <FileText className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">No documents uploaded yet</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Upload a document to get started</p>
            <div className="mt-4">
              <Button variant="primary" onClick={() => navigate('/upload')}>Upload Document</Button>
            </div>
          </GlassCard>
        ) : (
          <div className="space-y-3">
            {documents.map((doc) => (
              <motion.div key={doc.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <GlassCard className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-5 h-5 text-blue-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{doc.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="info">{doc.fileType}</Badge>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {(doc.fileSize / 1024).toFixed(1)} KB
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {doc.content.length.toLocaleString()} chars
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(doc.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" icon={<Search className="w-4 h-4" />} onClick={() => navigate('/search', { state: { text: doc.content } })} />
                      <Button variant="ghost" size="sm" icon={<Shield className="w-4 h-4" />} onClick={() => navigate('/plagiarism', { state: { text: doc.content } })} />
                      <Button variant="ghost" size="sm" icon={<Brain className="w-4 h-4" />} onClick={() => navigate('/ai-analysis', { state: { text: doc.content } })} />
                      <Button variant="ghost" size="sm" icon={<Trash2 className="w-4 h-4" />} onClick={() => removeDocument(doc.id)} />
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
