
import React, { useState, useCallback } from 'react';
import { generateWebsite } from './services/geminiService';
import type { GeneratedFile } from './types';
import { Header } from './components/Header';
import { PromptForm } from './components/PromptForm';
import { LoadingState } from './components/LoadingState';
import { ResultsView } from './components/ResultsView';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('a portfolio for a photographer specializing in black and white urban landscapes');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedFiles, setGeneratedFiles] = useState<GeneratedFile[] | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewContent, setPreviewContent] = useState<string | null>(null);

  const handleSubmit = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setGeneratedFiles(null);
    setPreviewUrl(null);
    setPreviewContent(null);

    try {
      const files = await generateWebsite(prompt);
      setGeneratedFiles(files);

      // Create a live preview URL and content
      const htmlFile = files.find(f => f.path === 'index.html');
      const cssFile = files.find(f => f.path === 'style.css');
      const jsFile = files.find(f => f.path === 'script.js');

      if (htmlFile) {
        let htmlContent = htmlFile.content;
        if (cssFile) {
          htmlContent = htmlContent.replace(
            /<link rel="stylesheet" href="style.css">/g,
            `<style>${cssFile.content}</style>`
          );
        }
        if (jsFile) {
          htmlContent = htmlContent.replace(
            /<script src="script.js" defer><\/script>/g,
            `<script>${jsFile.content}</script>`
          );
        }
        
        const dataUrl = `data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`;
        setPreviewUrl(dataUrl);
        setPreviewContent(htmlContent);
      }

    } catch (err) {
      // FIX: Added opening brace for the catch block
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt, isLoading]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-50 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-7xl mx-auto flex flex-col gap-8">
        <Header />
        
        <main className="flex-grow w-full">
          <PromptForm
            prompt={prompt}
            setPrompt={setPrompt}
            isLoading={isLoading}
            onSubmit={handleSubmit}
          />
          
          {isLoading && <LoadingState />}
          
          {error && (
            <div className="mt-8 bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg" role="alert">
              <strong className="font-bold">Error:</strong>
              <span className="block sm:inline ml-2">{error}</span>
            </div>
          )}

          {generatedFiles && previewUrl && previewContent && (
            <ResultsView files={generatedFiles} previewUrl={previewUrl} previewContent={previewContent} />
          )}
        </main>

        <footer className="text-center text-gray-500 text-sm mt-8">
          <p>Powered by Gemini API. Built for demonstration purposes.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
