import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

export interface DocEntry {
  id: string;
  title: string;
  content: string;
  fileType: string;
  fileSize: number;
  createdAt: string;
}

interface DocumentContextType {
  documents: DocEntry[];
  addDocument: (doc: Omit<DocEntry, 'id' | 'createdAt'>) => DocEntry;
  removeDocument: (id: string) => void;
  getDocument: (id: string) => DocEntry | undefined;
}

const DocumentContext = createContext<DocumentContextType | undefined>(undefined);

export function DocumentProvider({ children }: { children: ReactNode }) {
  const [documents, setDocuments] = useState<DocEntry[]>([]);

  const addDocument = (doc: Omit<DocEntry, 'id' | 'createdAt'>): DocEntry => {
    const entry: DocEntry = {
      ...doc,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setDocuments(prev => [entry, ...prev]);
    return entry;
  };

  const removeDocument = (id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id));
  };

  const getDocument = (id: string) => {
    return documents.find(d => d.id === id);
  };

  return (
    <DocumentContext.Provider value={{ documents, addDocument, removeDocument, getDocument }}>
      {children}
    </DocumentContext.Provider>
  );
}

export function useDocuments() {
  const context = useContext(DocumentContext);
  if (!context) throw new Error('useDocuments must be used within DocumentProvider');
  return context;
}
