import React from 'react';
import { resumeData } from '../data/resume';
import { Terminal, TrendingUp, Building2, MapPin } from 'lucide-react';


export const Experience: React.FC = () => {
  return (
    <section id="experience" className="py-12 px-4 sm:px-8 border-b border-[#2A2A2A]">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Section Header */}
        <div className="flex items-center gap-2 text-sm font-mono text-[#777777] border-b border-[#2A2A2A] pb-3">
          <span className="text-[#8AFF80]">yash@portfolio:~$</span>
          <span className="text-[#E6E6E6] font-semibold">cat experience.log</span>
        </div>

        {/* Section Title */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl sm:text-3xl font-bold font-editorial text-[#E6E6E6] flex items-center gap-2">
            <Terminal size={22} className="text-[#8AFF80]" />
            <span>Professional Work Experience</span>
          </h2>
          <span className="text-xs font-mono text-[#5FAF5F] border border-[#5FAF5F]/30 bg-[#5FAF5F]/10 px-2.5 py-0.5 rounded">
            TOTAL_ROLES: 2
          </span>
        </div>

        {/* Log Stream Container */}
        <div className="space-y-6 font-mono">
          {resumeData.experiences.map((exp) => (
            <div
              key={exp.id}
              className="bg-[#0D0D0D] border border-[#2A2A2A] rounded-md p-5 sm:p-6 space-y-4 hover:border-[#5FAF5F]/50 transition-all relative overflow-hidden group"
            >
              {/* Highlight Metric Pill if present */}
              {exp.highlightMetric && (
                <div className="absolute top-4 right-4 bg-[#8AFF80]/10 border border-[#8AFF80]/40 px-3 py-1 rounded text-right flex items-center gap-1.5 shadow-[0_0_10px_rgba(138,255,128,0.1)]">
                  <TrendingUp size={14} className="text-[#8AFF80]" />
                  <div>
                    <span className="text-[10px] text-[#777777] block leading-none">IMPACT</span>
                    <span className="text-sm font-bold text-[#8AFF80]">{exp.highlightMetric}</span>
                  </div>
                </div>
              )}

              {/* Timestamp & Company Title */}
              <div className="space-y-1 pr-24">
                <div className="text-xs text-[#FFCC66] font-semibold flex items-center gap-2">
                  <span>[{exp.startDate} → {exp.endDate}]</span>
                  <span className="text-[#2A2A2A]">•</span>
                  <span className="text-[#777777] flex items-center gap-1">
                    <MapPin size={11} /> {exp.location}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-[#E6E6E6] flex items-center gap-2">
                  <Building2 size={18} className="text-[#8AFF80]" />
                  <span>{exp.company}</span>
                </h3>

                <div className="text-xs text-[#777777]">{exp.fullCompany}</div>
                <div className="text-sm text-[#8AFF80] font-medium pt-0.5">
                  ROLE: {exp.role}
                </div>
              </div>

              {/* Log Entries */}
              <div className="pt-3 border-t border-[#2A2A2A] space-y-2 text-xs sm:text-sm">
                {exp.logs.map((log, i) => {
                  const isAccuracyLog = log.includes('97%') || log.includes('40%');
                  return (
                    <div
                      key={i}
                      className={`flex items-start gap-2.5 ${
                        isAccuracyLog ? 'text-[#8AFF80] font-semibold bg-[#8AFF80]/5 p-1.5 rounded border-l-2 border-[#8AFF80]' : 'text-[#E6E6E6]'
                      }`}
                    >
                      <span className="text-[#5FAF5F] shrink-0 font-mono">[INFO]</span>
                      <span className="leading-relaxed">{log}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
