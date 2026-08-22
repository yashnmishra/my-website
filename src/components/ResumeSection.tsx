import React, { useState } from 'react';
import { Download, FileText, CheckCircle2, Eye } from 'lucide-react';


export const ResumeSection: React.FC = () => {
  const [downloading, setDownloading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const handleDownload = () => {
    setDownloading(true);
    // Generate/Trigger printable resume download
    setTimeout(() => {
      window.print();
      setDownloading(false);
    }, 500);
  };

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
              Verified resume containing all ML research at IIT-Hyderabad CMT-GSC, Acube AI internship, full-stack AI projects, and degree metadata.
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

            <button
              onClick={handleDownload}
              disabled={downloading}
              className="w-full sm:w-auto px-5 py-2.5 rounded bg-[#8AFF80]/10 hover:bg-[#8AFF80]/20 border border-[#5FAF5F] text-[#8AFF80] text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_0_12px_rgba(138,255,128,0.1)]"
            >
              <Download size={15} />
              <span>{downloading ? 'GENERATING PDF...' : '[DOWNLOAD RESUME]'}</span>
            </button>
          </div>
        </div>

        {/* Collapsible Resume Snapshot Preview */}
        {showPreview && (
          <div className="bg-[#080808] border border-[#2A2A2A] rounded-md p-6 space-y-4 text-xs font-mono text-[#E6E6E6]">
            <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3">
              <span className="text-[#8AFF80] font-bold">PREVIEW: YASH NAVIN MISHRA</span>
              <span className="text-[#777777]">FORMAT: PDF / PRINTABLE</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <strong className="text-[#FFCC66] block mb-1">EXPERIENCE HIGHLIGHTS</strong>
                <ul className="space-y-1 text-[#777777]">
                  <li>• Data Analyst at CMT-GSC (IIT-Hyderabad) - 97%+ Accuracy</li>
                  <li>• Data Analysis Intern at Acube AI - 40% Query Resolution Reduction</li>
                </ul>
              </div>
              <div>
                <strong className="text-[#FFCC66] block mb-1">EDUCATION & TECH STACK</strong>
                <ul className="space-y-1 text-[#777777]">
                  <li>• B.Tech in Artificial Intelligence (2025)</li>
                  <li>• Python, Scikit-learn, XGBoost, Azure AI, Docker, SQL, QGIS</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
