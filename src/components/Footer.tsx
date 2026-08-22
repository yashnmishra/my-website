import React from 'react';
import { resumeData } from '../data/resume';
import { ArrowUp } from 'lucide-react';


export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="py-8 px-4 sm:px-8 border-t border-[#2A2A2A] bg-[#080808] font-mono text-xs text-[#777777]">
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Terminal Exit Line */}
        <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3">
          <div className="flex items-center gap-2">
            <span className="text-[#8AFF80]">yash@portfolio:~$</span>
            <span className="text-[#E6E6E6] font-semibold">exit</span>
          </div>

          <button
            onClick={scrollToTop}
            className="text-[11px] text-[#5FAF5F] hover:text-[#8AFF80] flex items-center gap-1 border border-[#2A2A2A] hover:border-[#5FAF5F] px-2.5 py-1 rounded transition-all cursor-pointer"
          >
            <ArrowUp size={13} />
            <span>TOP [SCR]</span>
          </button>
        </div>

        {/* Output */}
        <div className="space-y-1 text-xs">
          <div className="text-[#5FAF5F]">Session terminated.</div>
          <div className="text-[#E6E6E6]">
            © {new Date().getFullYear()} {resumeData.personal.name}. All rights reserved.
          </div>
          <div className="text-[#777777] italic text-[11px] pt-1">
            Built with: Python mindset, AI curiosity, and too many terminal commands.
          </div>
        </div>
      </div>
    </footer>
  );
};
