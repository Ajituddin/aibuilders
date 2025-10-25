
import React from 'react';
import { SparklesIcon } from './icons';

export const Header: React.FC = () => {
  return (
    <header className="text-center">
      <div className="flex items-center justify-center gap-3 mb-4">
        <SparklesIcon className="w-8 h-8 text-brand-secondary" />
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-brand-secondary">
          Loveable AI Clone
        </h1>
      </div>
      <p className="max-w-2xl mx-auto text-lg text-gray-400">
        Generate stylish, interactive websites with simulated backends. Describe your vision and let our AI bring it to life with Tailwind CSS and dynamic JavaScript.
      </p>
    </header>
  );
};
