import React from 'react';
import { resumeData } from '../data/resume';
import { GraduationCap, Cpu } from 'lucide-react';


export const Education: React.FC = () => {
  const { education } = resumeData;

  return (
    <section id="education" className="py-12 px-4 sm:px-8 border-b border-[#2A2A2A]">
      <div className="max-w-4xl mx-auto space-y-6 font-mono">
        {/* Section Header */}
        <div className="flex items-center gap-2 text-sm text-[#777777] border-b border-[#2A2A2A] pb-3">
          <span className="text-[#8AFF80]">yash@portfolio:~$</span>
          <span className="text-[#E6E6E6] font-semibold">cat education.txt</span>
        </div>

        {/* Section Title */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl sm:text-3xl font-bold font-editorial text-[#E6E6E6] flex items-center gap-2">
            <GraduationCap size={22} className="text-[#8AFF80]" />
            <span>Academic Qualifications</span>
          </h2>
          <span className="text-xs text-[#8AFF80] border border-[#8AFF80]/30 bg-[#8AFF80]/10 px-2.5 py-0.5 rounded">
            STATUS: VERIFIED
          </span>
        </div>

        {/* Sysinfo Card Layout */}
        <div className="bg-[#0D0D0D] border border-[#2A2A2A] rounded-md p-5 sm:p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#2A2A2A] pb-4">
            <div>
              <div className="text-xs text-[#FFCC66] font-semibold uppercase tracking-wider mb-1">
                DEGREE CONFERRED // 2025
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#E6E6E6]">
                {education.degree} IN {education.field}
              </h3>
              <div className="text-sm text-[#8AFF80] mt-1 font-medium">
                {education.institution}
              </div>
              <div className="text-xs text-[#777777]">{education.location}</div>
            </div>

            <div className="bg-[#080808] border border-[#5FAF5F]/40 p-3 rounded text-right shrink-0">
              <span className="text-[10px] text-[#777777] block">GRADUATION YEAR</span>
              <span className="text-2xl font-extrabold text-[#8AFF80]">{education.graduatedYear}</span>
            </div>
          </div>

          {/* Terminal Key-Value Sysinfo Output */}
          <div className="space-y-2">
            <div className="text-xs text-[#777777] mb-2 flex items-center gap-1.5">
              <Cpu size={13} className="text-[#8AFF80]" />
              <span>SYS_INFO_VAR_DUMP</span>
            </div>

            <div className="bg-[#080808] border border-[#2A2A2A] rounded p-4 text-xs font-mono text-[#E6E6E6] space-y-1.5">
              {Object.entries(education.metadata).map(([key, val]) => (
                <div key={key} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1A1A1A] pb-1">
                  <span className="text-[#FFCC66] font-semibold">{key}=</span>
                  <span className="text-[#8AFF80]">"{val}"</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
