import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useDocuments } from '../hooks/useDocuments';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, File, X, Check, Loader2, Search, Shield, ChevronDown } from 'lucide-react';
import { TerminalShell } from '../components/layout/TerminalShell';
import { analyzeDocumentText } from '../lib/kmp';
import { algorithmOptions, getAlgorithmProfile, type AlgorithmKey } from '../lib/algorithmComplexity';
import { extractDocumentText } from '../lib/documentParser';

interface UploadedFile {
  file: File;
  content: string;
  progress: number;
  status: 'reading' | 'saving' | 'done' | 'error';
  error?: string;
  warning?: string;
  docId?: string;
  kmpStats?: ReturnType<typeof analyzeDocumentText>;
}

export function UploadPage() {
  const { addDocument, documents, removeDocument } = useDocuments();
  const navigate = useNavigate();
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [algorithmKey, setAlgorithmKey] = useState<AlgorithmKey>('kmp');
  const selectedAlgorithm = getAlgorithmProfile(algorithmKey);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const startIndex = files.length;
    const newFiles: UploadedFile[] = acceptedFiles.map(f => ({
      file: f,
      content: '',
      progress: 0,
      status: 'reading' as const,
    }));
    setFiles(prev => [...prev, ...newFiles]);

    for (let i = 0; i < acceptedFiles.length; i++) {
      const file = acceptedFiles[i];
      const fileIndex = startIndex + i;
      try {
        const parsed = await extractDocumentText(file);
        const content = parsed.text;
        const kmpStats = analyzeDocumentText(content);

        setFiles(prev => prev.map((f, idx) =>
          idx === fileIndex ? { ...f, content, warning: parsed.warning, kmpStats, progress: 50, status: 'saving' } : f
        ));

        const doc = addDocument({
          title: file.name,
          content,
          fileType: file.name.split('.').pop() || 'txt',
          fileSize: file.size,
        });

        setFiles(prev => prev.map((f, idx) =>
          idx === fileIndex ? { ...f, progress: 100, status: 'done', docId: doc.id } : f
        ));
      } catch (err) {
        setFiles(prev => prev.map((f, idx) =>
          idx === fileIndex ? { ...f, status: 'error', error: String(err) } : f
        ));
      }
    }
  }, [files.length, addDocument]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.txt'],
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc'],
    },
    multiple: true,
  });

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <p className="font-mono text-xs text-pink-300/40 mb-2">
        <span className="text-pink-400">$</span> ./upload --extract --kmp
      </p>
      <h1 className="text-2xl font-bold text-white font-mono mb-1">Upload Documents</h1>
      <p className="text-pink-200/40 font-mono text-sm mb-6">
        Extract text from PDF, DOCX, DOC, or TXT, then compare search algorithms by complexity.
      </p>

      <div className="mb-6 rounded-xl border border-pink-500/15 bg-[#0f0a10] p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-xs text-pink-300/40 uppercase tracking-wider">algorithm selection</p>
            <h2 className="text-lg font-semibold text-white mt-1">Choose a complexity profile</h2>
            <p className="text-sm text-pink-200/40 mt-1">The selected option controls the complexity table shown below.</p>
          </div>
          <div className="relative w-full sm:w-80">
            <select
              value={algorithmKey}
              onChange={(e) => setAlgorithmKey(e.target.value as AlgorithmKey)}
              className="w-full appearance-none rounded-lg border border-pink-500/15 bg-[#1a0f1a] px-4 py-3 pr-10 font-mono text-sm text-white outline-none transition-colors focus:border-pink-500/40"
            >
              {algorithmOptions.map((option) => (
                <option key={option.key} value={option.key}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 w-4 h-4 -translate-y-1/2 text-pink-300/40" />
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-lg border border-pink-500/15 bg-[#1a0f1a]">
          <table className="min-w-full font-mono text-sm">
            <thead className="bg-[#0f0a10] text-pink-200/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Metric</th>
                <th className="px-4 py-3 text-left font-medium">Best Case</th>
                <th className="px-4 py-3 text-left font-medium">Average Case</th>
                <th className="px-4 py-3 text-left font-medium">Worst Case</th>
              </tr>
            </thead>
            <tbody>
              {selectedAlgorithm.metrics.map((metric) => (
                <tr key={metric.metric} className="border-t border-pink-500/10">
                  <td className="px-4 py-3 text-white">{metric.metric}</td>
                  <td className="px-4 py-3 text-emerald-400">{metric.bestCase}</td>
                  <td className="px-4 py-3 text-pink-300">{metric.averageCase}</td>
                  <td className="px-4 py-3 text-red-400">{metric.worstCase}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 rounded-lg border border-pink-500/15 bg-[#1a0f1a] p-4 font-mono text-xs text-pink-200/50">
          <span className="text-white">{selectedAlgorithm.label}</span> uses <span className="text-pink-400">{selectedAlgorithm.cFile}</span> for the core C implementation.
        </div>
      </div>

      <TerminalShell title="~/upload/inbox">
        <div
          {...getRootProps()}
          className={`
            rounded-lg border-2 border-dashed p-10 text-center cursor-pointer transition-all
            ${isDragActive ? 'border-pink-400 bg-pink-500/5' : 'border-pink-500/20 hover:border-pink-400/40'}
          `}
        >
          <input {...getInputProps()} />
          <Upload className="w-10 h-10 text-pink-400 mx-auto mb-3" />
          <p className="font-mono text-sm text-white">
            {isDragActive ? 'drop files here' : 'drag & drop or click to browse'}
          </p>
          <p className="font-mono text-xs text-pink-300/40 mt-1">.pdf .docx .txt</p>
        </div>

        <AnimatePresence>
          {files.length > 0 && (
            <motion.div className="mt-6 space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {files.map((f, i) => (
                <motion.div
                  key={`${f.file.name}-${i}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-lg border border-pink-500/15 bg-[#1a0f1a] p-4"
                >
                  <div className="flex items-center gap-3">
                    {f.file.name.endsWith('.pdf') ? (
                      <File className="w-5 h-5 text-rose-400" />
                    ) : (
                      <FileText className="w-5 h-5 text-pink-400" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-sm text-white truncate">{f.file.name}</p>
                      <p className="font-mono text-xs text-pink-200/40">
                        {(f.file.size / 1024).toFixed(1)} KB
                        {f.status === 'done' && <Badge variant="success" className="ml-2">ready</Badge>}
                        {f.status === 'reading' && <Badge variant="info" className="ml-2">extracting</Badge>}
                        {f.status === 'saving' && <Badge variant="warning" className="ml-2">kmp prep</Badge>}
                      </p>
                    </div>
                    {f.status === 'done' && <Check className="w-5 h-5 text-emerald-400" />}
                    {f.status === 'reading' && <Loader2 className="w-5 h-5 text-pink-400 animate-spin" />}
                    <button type="button" onClick={() => removeFile(i)} className="text-pink-300/40 hover:text-red-400">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {f.content && f.status === 'done' && (
                    <div className="mt-4 space-y-3">
                      {f.kmpStats && (
                        <motion.div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                          <div className="p-2 rounded bg-[#0f0a10] border border-pink-500/10">
                            <span className="text-pink-200/40">chars</span>
                            <p className="text-pink-300 font-semibold">{f.kmpStats.charCount.toLocaleString()}</p>
                          </div>
                          <div className="p-2 rounded bg-[#0f0a10] border border-pink-500/10">
                            <span className="text-pink-200/40">words</span>
                            <p className="text-pink-300 font-semibold">{f.kmpStats.wordCount.toLocaleString()}</p>
                          </div>
                          <div className="p-2 rounded bg-[#0f0a10] border border-pink-500/10 col-span-2">
                            <span className="text-pink-200/40">LPS preview ({f.kmpStats.samplePattern})</span>
                            <p className="text-emerald-400 font-semibold">[{f.kmpStats.prefixTable.join(', ')}]</p>
                          </div>
                        </motion.div>
                      )}
                      {f.warning && (
                        <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-300 font-mono">
                          {f.warning}
                        </div>
                      )}
                      <div className="p-3 rounded-lg bg-[#0f0a10] border border-pink-500/10 max-h-48 overflow-y-auto">
                        <p className="text-[10px] text-pink-300/40 uppercase tracking-wider mb-2">extracted text</p>
                        <pre className="text-xs text-pink-100/70 whitespace-pre-wrap font-mono leading-relaxed">
                          {f.content.slice(0, 2000)}
                          {f.content.length > 2000 && '\n…'}
                        </pre>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <Button variant="primary" size="sm" icon={<Search className="w-3.5 h-3.5" />} onClick={() => navigate('/search', { state: { text: f.content } })}>
                          KMP Search
                        </Button>
                        <Button variant="secondary" size="sm" icon={<Shield className="w-3.5 h-3.5" />} onClick={() => navigate('/plagiarism', { state: { textA: f.content } })}>
                          Plagiarism Check
                        </Button>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </TerminalShell>

      {documents.length > 0 && (
        <section className="mt-8">
          <p className="font-mono text-xs text-pink-300/40 mb-3">
            <span className="text-pink-400">$</span> cat ./documents
          </p>
          <div className="space-y-2">
            {documents.map(doc => (
              <div key={doc.id} className="flex items-center justify-between p-3 rounded-lg border border-pink-500/15 bg-[#0f0a10] font-mono text-sm">
                <span className="text-white truncate">{doc.title}</span>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button type="button" className="text-pink-400 text-xs hover:underline" onClick={() => navigate('/search', { state: { text: doc.content } })}>
                    search
                  </button>
                  <button type="button" className="text-pink-300/40 text-xs hover:text-red-400" onClick={() => removeDocument(doc.id)}>
                    rm
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
