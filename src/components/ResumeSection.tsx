import React, { useState } from 'react';
import { Download, FileText, CheckCircle2, Eye } from 'lucide-react';
import resumePdf from '../../assets/2026-resume.pdf';

export const ResumeSection: React.FC = () => {
  const [showPreview, setShowPreview] = useState(false);

  return (
    <section id="resume" className="py-12 px-4 sm:px-8 border-b border-[#2A2A2A]">
      <div className="max-w-4xl mx-auto space-y-6 font-mono">
        {/* Section Header */}
        <div className="flex items-center gap-2 text-sm text-[#777777] border-b border-[#2A2A2A] pb-3">
          <span className="text-[#8AFF80]">yash@portfolio:~$</span>
          <span className="text-[#E6E6E6] font-semibold">./download_resume.sh</span>
        </div>

        {/* Card Frame */}
        <div className="bg-[#0D0D0D] border border-[#2A2A2A] rounded-md p-6 sm:p-8 space-y-6 text-center sm:text-left flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="text-xs text-[#5FAF5F] flex items-center gap-1.5 justify-center sm:justify-start">
              <CheckCircle2 size={14} className="text-[#8AFF80]" />
              <span>Resume document detected and ready.</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-[#E6E6E6] flex items-center gap-2 justify-center sm:justify-start">
              <FileText size={24} className="text-[#FFCC66]" />
              <span>YASH_NAVIN_MISHRA_RESUME.pdf</span>
            </h2>

            <p className="text-xs text-[#777777] font-sans-body">
              Verified resume containing all ML research at IIT-Hyderabad CMT-GSC, Acube AI internship, and full-stack AI projects.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="w-full sm:w-auto px-4 py-2.5 rounded bg-[#1A1A1A] hover:bg-[#252525] border border-[#2A2A2A] text-[#E6E6E6] text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Eye size={15} />
              <span>{showPreview ? 'HIDE SUMMARY' : 'PREVIEW RESUME'}</span>
            </button>

            <a
              href={resumePdf}
              download="Yash_Navin_Mishra_Resume.pdf"
              aria-label="Download Yash Navin Mishra resume as PDF"
              className="w-full sm:w-auto px-5 py-2.5 rounded bg-[#8AFF80]/10 hover:bg-[#8AFF80]/20 border border-[#5FAF5F] text-[#8AFF80] text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_0_12px_rgba(138,255,128,0.1)] inline-flex"
            >
              <Download size={15} />
              <span>[DOWNLOAD RESUME]</span>
            </a>
          </div>
        </div>

        {/* Collapsible Resume Snapshot Preview */}
        {showPreview && (
          <div className="bg-[#080808] border border-[#2A2A2A] rounded-md p-3.5 space-y-2 text-xs font-mono text-[#E6E6E6]">
            <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-2 text-[11px]">
              <span className="text-[#8AFF80] font-bold">PREVIEW // HIGHLIGHTS</span>
              <span className="text-[#777777]">PDF / PRINTABLE</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] sm:text-xs text-[#777777]">
              <span><strong className="text-[#FFCC66]">CMT-GSC (IIT-H):</strong> 97%+ Acc ML</span>
              <span className="text-[#2A2A2A]">•</span>
              <span><strong className="text-[#FFCC66]">Acube AI:</strong> 40% Query Time Cut</span>
              <span className="text-[#2A2A2A]">•</span>
              <span><strong className="text-[#FFCC66]">Edu:</strong> B.Tech AI (2025)</span>
              <span className="text-[#2A2A2A]">•</span>
              <span><strong className="text-[#FFCC66]">Stack:</strong> Python, Scikit-learn, XGBoost, Azure AI, Docker</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
