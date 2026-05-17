import * as mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

let pdfWorkerConfigured = false;

export interface ParsedDocumentText {
  text: string;
  source: 'text' | 'pdf' | 'docx' | 'doc' | 'fallback';
  warning?: string;
}

function configurePdfWorker() {
  if (pdfWorkerConfigured) return;
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
  pdfWorkerConfigured = true;
}

function normalizeText(text: string) {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function extractPdfText(file: File): Promise<ParsedDocumentText> {
  configurePdfWorker();

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const parts: string[] = [];

  for (let pageIndex = 1; pageIndex <= pdf.numPages; pageIndex++) {
    const page = await pdf.getPage(pageIndex);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
      .trim();

    if (pageText) {
      parts.push(pageText);
    }
  }

  const text = normalizeText(parts.join('\n\n'));

  return {
    text: text || '[No extractable text found in PDF]',
    source: 'pdf',
    warning: text ? undefined : 'This PDF did not expose any selectable text. It may be scanned and need OCR.',
  };
}

async function extractWordText(file: File): Promise<ParsedDocumentText> {
  const isLegacyDoc = file.name.toLowerCase().endsWith('.doc');

  try {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    const text = normalizeText(result.value || '');

    return {
      text: text || (isLegacyDoc ? '[No reliable text could be extracted from this .doc file]' : '[No extractable text found in DOCX]'),
      source: isLegacyDoc ? 'doc' : 'docx',
      warning: text
        ? undefined
        : 'Legacy .doc files are not reliably supported in the browser. Convert to .docx for best results.',
    };
  } catch {
    const fallbackText = normalizeText(await file.text());

    return {
      text: fallbackText || '[Legacy .doc files are binary and could not be parsed in-browser]',
      source: isLegacyDoc ? 'doc' : 'docx',
      warning: 'Legacy .doc files are binary and are not reliably supported in the browser. Convert to .docx for best results.',
    };
  }
}

export async function extractDocumentText(file: File): Promise<ParsedDocumentText> {
  const lowerName = file.name.toLowerCase();

  if (file.type === 'text/plain' || lowerName.endsWith('.txt')) {
    return {
      text: normalizeText(await file.text()) || '[No extractable text found in TXT]',
      source: 'text',
    };
  }

  if (file.type === 'application/pdf' || lowerName.endsWith('.pdf')) {
    return extractPdfText(file);
  }

  if (
    file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    file.type === 'application/msword' ||
    lowerName.endsWith('.docx') ||
    lowerName.endsWith('.doc')
  ) {
    return extractWordText(file);
  }

  const fallbackText = normalizeText(await file.text());

  return {
    text: fallbackText || '[Unsupported file type]',
    source: 'fallback',
    warning: fallbackText ? undefined : 'Unsupported file type. Upload a PDF, DOCX, DOC, or TXT file.',
  };
}