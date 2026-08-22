import React from 'react';
import { resumeData } from '../data/resume';
import { Award, PackageCheck } from 'lucide-react';


export const Certifications: React.FC = () => {
  return (
    <section id="certifications" className="py-12 px-4 sm:px-8 border-b border-[#2A2A2A]">
      <div className="max-w-4xl mx-auto space-y-6 font-mono">
        {/* Section Header */}
        <div className="flex items-center gap-2 text-sm text-[#777777] border-b border-[#2A2A2A] pb-3">
          <span className="text-[#8AFF80]">yash@portfolio:~$</span>
          <span className="text-[#E6E6E6] font-semibold">ls certifications/</span>
        </div>

        {/* Section Title */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl sm:text-3xl font-bold font-editorial text-[#E6E6E6] flex items-center gap-2">
            <Award size={22} className="text-[#FFCC66]" />
            <span>Verified Industry Certifications</span>
          </h2>
          <span className="text-xs text-[#8AFF80] border border-[#8AFF80]/30 bg-[#8AFF80]/10 px-2.5 py-0.5 rounded">
            PKG_STATUS: INSTALLED
          </span>
        </div>

        {/* System Package List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {resumeData.certifications.map((cert) => (
            <div
              key={cert.id}
              className="bg-[#0D0D0D] border border-[#2A2A2A] rounded-md p-4 space-y-3 hover:border-[#5FAF5F]/60 transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#FFCC66] font-bold flex items-center gap-1.5">
                  <PackageCheck size={14} className="text-[#8AFF80]" />
                  <span>{cert.pkgName}</span>
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded border border-[#5FAF5F]/40 text-[#8AFF80] bg-[#8AFF80]/10 font-bold">
                  [{cert.status}]
                </span>
              </div>

              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#E6E6E6] group-hover:text-[#8AFF80] transition-colors">
                  {cert.title}
                </h3>
                <div className="text-xs text-[#777777] mt-1">
                  ISSUER: <span className="text-[#E6E6E6]">{cert.issuer}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
