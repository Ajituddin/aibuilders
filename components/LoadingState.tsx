
import React, { useState, useEffect } from 'react';

const loadingMessages = [
  "Warming up the AI's creative circuits...",
  "Sketching digital blueprints...",
  "Translating ideas into code...",
  "Styling with pixel-perfect precision...",
  "Assembling HTML, CSS, and JavaScript...",
  "Running final checks...",
  "Almost there! Preparing the big reveal...",
];

export const LoadingState: React.FC = () => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prevIndex) => (prevIndex + 1) % loadingMessages.length);
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mt-8 flex flex-col items-center justify-center gap-4 p-6 bg-gray-800/50 rounded-lg">
      <div className="w-12 h-12 border-4 border-t-brand-primary border-gray-600 rounded-full animate-spin"></div>
      <p className="text-gray-300 text-lg text-center transition-opacity duration-500">
        {loadingMessages[messageIndex]}
      </p>
    </div>
  );
};
