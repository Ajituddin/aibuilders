import React, { useState } from 'react';
import JSZip from 'jszip';
import type { GeneratedFile } from '../types';
import { ExternalLinkIcon, SparklesIcon, EyeIcon, CodeBracketIcon, DownloadIcon } from './icons';

interface ResultsViewProps {
  files: GeneratedFile[];
  previewUrl: string;
  previewContent: string;
}

const CodeBlock: React.FC<{ content: string }> = ({ content }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };
    
    return (
        <div className="relative group h-full">
            <pre className="bg-gray-900 text-gray-200 p-4 rounded-b-lg overflow-auto text-sm h-full">
                <code>{content}</code>
            </pre>
            <button
                onClick={handleCopy}
                className="absolute top-2 right-2 p-1.5 bg-gray-700 text-gray-300 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-gray-600"
                aria-label="Copy code"
            >
                {copied ? 'Copied!' : 'Copy'}
            </button>
        </div>
    );
};


export const ResultsView: React.FC<ResultsViewProps> = ({ files, previewUrl, previewContent }) => {
  const [activeCodeTab, setActiveCodeTab] = useState<string>(files[0]?.path || '');
  const [activeView, setActiveView] = useState<'preview' | 'code'>('preview');
  const [isZipping, setIsZipping] = useState<boolean>(false);

  const handleDownloadZip = async () => {
    setIsZipping(true);
    try {
        const zip = new JSZip();
        files.forEach(file => {
            zip.file(file.path, file.content);
        });
        const blob = await zip.generateAsync({ type: 'blob' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'generated-website.zip';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);
    } catch (error) {
        console.error("Error creating zip file:", error);
        // In a real app, you might want to show a user-facing error message here.
    } finally {
        setIsZipping(false);
    }
  };

  const codeView = (
    <div className="flex flex-col bg-gray-800 rounded-lg border border-gray-700 h-full">
      <div className="border-b border-gray-700 px-4">
        <nav className="-mb-px flex space-x-4" aria-label="Tabs">
          {files.map((file) => (
            <button
              key={file.path}
              onClick={() => setActiveCodeTab(file.path)}
              className={`${
                activeCodeTab === file.path
                  ? 'border-brand-primary text-brand-primary'
                  : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
              } whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}
            >
              {file.path}
            </button>
          ))}
        </nav>
      </div>
      <div className="mt-0 flex-grow relative">
        {files.map((file) => (
          <div key={file.path} className={`${activeCodeTab === file.path ? 'block' : 'hidden'} absolute inset-0`}>
            <CodeBlock content={file.content} />
          </div>
        ))}
      </div>
    </div>
  );

  const previewView = (
    <div className="w-full h-full bg-white rounded-lg overflow-hidden border-2 border-gray-700 shadow-lg">
      <iframe
        srcDoc={previewContent}
        title="Website Preview"
        className="w-full h-full"
        sandbox="allow-scripts allow-same-origin allow-forms"
      />
    </div>
  );

  return (
    <div className="mt-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
        <div className="w-full sm:w-auto">
          <div className="lg:hidden bg-gray-700/50 p-1 rounded-lg flex items-center justify-center space-x-1">
            <button
              onClick={() => setActiveView('preview')}
              aria-label="Show preview"
              className={`w-full flex items-center justify-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeView === 'preview' ? 'bg-brand-primary text-white shadow' : 'text-gray-300 hover:bg-gray-700'
              }`}
            >
              <EyeIcon className="w-5 h-5" />
              Preview
            </button>
            <button
              onClick={() => setActiveView('code')}
              aria-label="Show code"
              className={`w-full flex items-center justify-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeView === 'code' ? 'bg-brand-primary text-white shadow' : 'text-gray-300 hover:bg-gray-700'
              }`}
            >
              <CodeBracketIcon className="w-5 h-5" />
              Code
            </button>
          </div>
        </div>
        
        <h2 className="text-2xl font-bold text-white hidden lg:flex items-center gap-3">
            <SparklesIcon className="w-7 h-7 text-brand-secondary" />
            Generated Website
        </h2>
        
        <div className="flex items-center gap-4">
            <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-700 text-white font-semibold rounded-lg shadow-md hover:bg-gray-600 transition-colors duration-200"
            >
            <ExternalLinkIcon className="w-5 h-5" />
            Open in New Tab
            </a>
            <button
                onClick={handleDownloadZip}
                disabled={isZipping}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-primary text-white font-semibold rounded-lg shadow-md hover:bg-brand-primary/90 transition-colors duration-200 disabled:opacity-50 disabled:cursor-wait"
            >
                <DownloadIcon className="w-5 h-5" />
                {isZipping ? 'Packaging...' : 'Download ZIP'}
            </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[70vh]">
        <div className={`${activeView === 'preview' ? 'block' : 'hidden'} lg:block`}>
          {previewView}
        </div>
        <div className={`${activeView === 'code' ? 'block' : 'hidden'} lg:block`}>
          {codeView}
        </div>
      </div>
    </div>
  );
};