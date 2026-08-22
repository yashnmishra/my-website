import React from 'react';
import { resumeData } from '../data/resume';
import { FolderGit2, Download, Send, Sparkles } from 'lucide-react';
import { DynamicAsciiPortrait } from './DynamicAsciiPortrait';
import resumePdf from '../../assets/2026-resume.pdf';

export const Hero: React.FC = () => {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -80;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <section className="py-10 px-4 sm:px-8 border-b border-[#2A2A2A] bg-gradient-to-b from-[#0D0D0D] to-[#080808]">
      <div className="max-w-6xl mx-auto font-mono grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Text & Profile Info (~55% width) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Terminal Prompt Line */}
          <div className="flex items-center gap-2 text-sm text-[#777777]">
            <span className="text-[#8AFF80]">yash@portfolio:~$</span>
            <span className="text-[#E6E6E6] font-semibold">whoami</span>
          </div>

          {/* Main Name & Title Banner */}
          <div className="space-y-3 pt-1">
            <div className="inline-block text-[11px] text-[#5FAF5F] border border-[#5FAF5F]/30 bg-[#5FAF5F]/10 px-2.5 py-0.5 rounded uppercase tracking-wider mb-1">
              SYS.ID // AI_ENGINEER_CORE
            </div>
            
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#E6E6E6] tracking-tight uppercase font-mono-term">
              {resumeData.personal.name}
            </h1>

            <div className="text-lg sm:text-xl font-medium text-[#8AFF80] flex items-center gap-2 flex-wrap text-glow-green">
              <span>{resumeData.personal.title}</span>
              <span className="text-[#2A2A2A]">•</span>
              <span className="text-[#FFCC66] text-base">Data • ML • GenAI • Geospatial AI</span>
            </div>

            <p className="text-base sm:text-lg text-[#E6E6E6] italic font-editorial pt-1">
              "{resumeData.personal.tagline}"
            </p>
          </div>

          {/* Professional Positioning Card */}
          <div className="bg-[#0D0D0D] border border-[#2A2A2A] rounded-md p-4 sm:p-5 relative overflow-hidden group hover:border-[#5FAF5F]/50 transition-all">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#8AFF80]/5 rounded-full blur-xl pointer-events-none"></div>
            
            <div className="text-xs text-[#777777] mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[#FFCC66]">
                <Sparkles size={13} />
                <span>POSITION_STATEMENT.TXT</span>
              </span>
              <span className="text-[10px] text-[#777777] font-mono">[READ_ONLY]</span>
            </div>

            <p className="text-sm sm:text-base text-[#E6E6E6] leading-relaxed font-sans-body">
              {resumeData.personal.positioning}
            </p>
          </div>

          {/* Status Indicators / Terminal Badges */}
          <div className="flex flex-wrap gap-2 pt-1">
            {resumeData.personal.statusTags.map((tag, idx) => {
              const isAvailable = tag.includes('AVAILABLE');
              return (
                <span
                  key={idx}
                  className={`text-xs px-2.5 py-1 rounded border font-mono transition-all ${
                    isAvailable
                      ? 'border-[#8AFF80] text-[#8AFF80] bg-[#8AFF80]/10 font-bold animate-pulse'
                      : 'border-[#2A2A2A] text-[#777777] hover:text-[#E6E6E6] hover:border-[#5FAF5F] bg-[#0D0D0D]'
                  }`}
                >
                  {tag}
                </span>
              );
            })}
          </div>

          {/* Hero Terminal CTA Commands */}
          <div className="pt-3 flex flex-wrap items-center gap-3">
            <button
              onClick={() => scrollTo('projects')}
              className="px-4 py-2.5 rounded bg-[#8AFF80]/10 hover:bg-[#8AFF80]/20 border border-[#5FAF5F] hover:border-[#8AFF80] text-[#8AFF80] font-mono text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-[0_0_12px_rgba(138,255,128,0.1)] group"
            >
              <FolderGit2 size={16} className="group-hover:translate-x-0.5 transition-transform" />
              <span>$ view_projects</span>
            </button>

            <a
              href={resumePdf}
              download="Yash_Navin_Mishra_Resume.pdf"
              aria-label="Download Yash Navin Mishra resume as PDF"
              className="px-4 py-2.5 rounded bg-[#0D0D0D] hover:bg-[#1A1A1A] border border-[#2A2A2A] hover:border-[#FFCC66] text-[#FFCC66] font-mono text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer group inline-flex"
            >
              <Download size={16} className="group-hover:translate-y-0.5 transition-transform" />
              <span>$ download_resume</span>
            </a>

            <button
              onClick={() => scrollTo('contact')}
              className="px-4 py-2.5 rounded bg-[#0D0D0D] hover:bg-[#1A1A1A] border border-[#2A2A2A] hover:border-[#E6E6E6] text-[#E6E6E6] font-mono text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer group"
            >
              <Send size={16} className="group-hover:translate-x-0.5 transition-transform text-[#8AFF80]" />
              <span>$ contact_me</span>
            </button>
          </div>
        </div>

        {/* Right Column: Dynamic Hero ASCII Portrait (~45% width) */}
        <div className="lg:col-span-5 w-full flex justify-center pt-2 lg:pt-0">
          <DynamicAsciiPortrait />
        </div>
      </div>
    </section>
  );
};

