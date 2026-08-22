import React, { useState, useEffect } from 'react';
import { CheckCircle2, Play } from 'lucide-react';

interface BootAnimationProps {
  onComplete: () => void;
}

export const BootAnimation: React.FC<BootAnimationProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);

  const bootLogs = [
    { text: "yash@portfolio:~$ ./initialize.sh", delay: 100, isPrompt: true },
    { text: "Initializing kernel v2026.08...", delay: 250 },
    { text: "Loading profile modules...", delay: 400 },
    { text: "Loading experience logs & projects...", delay: 550 },
    { text: "[OK] Python 3.12 Runtime", delay: 700, isOk: true },
    { text: "[OK] Machine Learning / Scikit-learn", delay: 850, isOk: true },
    { text: "[OK] GenAI & LLM Services", delay: 1000, isOk: true },
    { text: "[OK] Geospatial Analysis (QGIS/Folium)", delay: 1150, isOk: true },
    { text: "System initialization complete.", delay: 1300, isHighlight: true },
    { text: "System ready. Launching portfolio environment...", delay: 1450, isHighlight: true }
  ];

  useEffect(() => {
    // Check if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      onComplete();
      return;
    }

    const timers: number[] = [];
    bootLogs.forEach((_, index) => {
      const timer = window.setTimeout(() => {
        setStep(index + 1);
        if (index === bootLogs.length - 1) {
          window.setTimeout(onComplete, 300);
        }
      }, bootLogs[index].delay);
      timers.push(timer);
    });


    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        timers.forEach(clearTimeout);
        onComplete();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 bg-[#080808] flex flex-col justify-center items-center p-4 font-mono select-none">
      <div className="w-full max-w-2xl bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg p-6 shadow-2xl relative">
        {/* Terminal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#2A2A2A] mb-4">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#FF6B6B]/80 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-[#FFCC66]/80 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-[#8AFF80]/80 inline-block"></span>
            <span className="text-xs text-[#777777] ml-2">system_boot.sh</span>
          </div>
          <button
            onClick={onComplete}
            className="text-xs text-[#5FAF5F] hover:text-[#8AFF80] border border-[#2A2A2A] hover:border-[#5FAF5F] px-2 py-1 rounded transition-colors flex items-center gap-1 cursor-pointer"
          >
            <span>SKIP</span>
            <span className="text-[10px] text-[#777777]">[ESC]</span>
          </button>
        </div>

        {/* Boot Console Output */}
        <div className="space-y-2 text-sm min-h-[220px] font-mono-term">
          {bootLogs.slice(0, step).map((log, i) => (
            <div key={i} className="flex items-center gap-2">
              {log.isPrompt ? (
                <span className="text-[#8AFF80] font-semibold">{log.text}</span>
              ) : log.isOk ? (
                <span className="text-[#8AFF80] flex items-center gap-1">
                  <CheckCircle2 size={14} className="inline text-[#8AFF80]" />
                  {log.text}
                </span>
              ) : log.isHighlight ? (
                <span className="text-[#FFCC66] font-semibold flex items-center gap-1">
                  <Play size={12} className="inline fill-[#FFCC66]" />
                  {log.text}
                </span>
              ) : (
                <span className="text-[#777777]">{log.text}</span>
              )}
            </div>
          ))}

          {step < bootLogs.length && (
            <span className="inline-block w-2 h-4 bg-[#8AFF80] cursor-blink"></span>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-[#2A2A2A] text-right text-[11px] text-[#777777]">
          Press <kbd className="px-1.5 py-0.5 bg-[#1A1A1A] border border-[#2A2A2A] text-[#E6E6E6] rounded">ESC</kbd> or click SKIP to bypass
        </div>
      </div>
    </div>
  );
};
