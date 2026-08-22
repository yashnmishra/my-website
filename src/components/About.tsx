import React from 'react';
import { resumeData } from '../data/resume';
import { FileText, Cpu, Database, Compass, Code2 } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <section id="about" className="py-12 px-4 sm:px-8 border-b border-[#2A2A2A]">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Section Header */}
        <div className="flex items-center gap-2 text-sm font-mono text-[#777777] border-b border-[#2A2A2A] pb-3">
          <span className="text-[#8AFF80]">yash@portfolio:~$</span>
          <span className="text-[#E6E6E6] font-semibold">cat about.txt</span>
        </div>

        {/* Major Title */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl sm:text-3xl font-bold font-editorial text-[#E6E6E6] flex items-center gap-2">
            <FileText size={22} className="text-[#8AFF80]" />
            <span>Profile & Technical Background</span>
          </h2>
          <span className="text-xs font-mono text-[#777777] border border-[#2A2A2A] px-2 py-0.5 rounded">
            FILE_SIZE: 1.4KB
          </span>
        </div>

        {/* Editorial Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono">
          {/* Main Editorial Text */}
          <div className="md:col-span-2 space-y-4 text-sm sm:text-base text-[#E6E6E6] font-sans-body leading-relaxed bg-[#0D0D0D] p-5 rounded-md border border-[#2A2A2A]">
            <p>
              <strong className="text-[#8AFF80] font-mono">{resumeData.personal.name}</strong> is an Artificial Intelligence graduate with hands-on experience building machine learning models and delivering data analysis, interactive visualizations, full-stack AI applications, and geospatial analysis.
            </p>
            <p>
              His professional work includes hands-on experience at <span className="text-[#FFCC66] font-mono font-medium">CMT-GSC (Critical Minerals Trackers - GeoSolution Center) at IIT-Hyderabad</span> and <span className="text-[#FFCC66] font-mono font-medium">Acube AI</span>, deploying high-accuracy ML models for critical mineral zone prediction and building enterprise Q&A bots and analytics dashboards.
            </p>
            <p>
              Driven by a practical engineering mindset, Yash focuses on translating raw multi-dimensional data into actionable predictive software, leveraging Python, spatial statistics, deep learning architectures, and modern cloud AI frameworks.
            </p>
          </div>

          {/* Key Engineering Pillars Side Card */}
          <div className="bg-[#0D0D0D] p-5 rounded-md border border-[#2A2A2A] space-y-4 text-xs font-mono">
            <div className="text-[#FFCC66] font-semibold border-b border-[#2A2A2A] pb-2 flex items-center gap-1.5">
              <Cpu size={14} />
              <span>CORE_PILLARS</span>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-2">
                <Code2 size={15} className="text-[#8AFF80] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[#E6E6E6] font-medium">Machine Learning & GenAI</div>
                  <div className="text-[#777777] text-[11px]">XGBoost, Random Forest, Gemini API, Azure AI Foundry</div>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Compass size={15} className="text-[#FFCC66] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[#E6E6E6] font-medium">Geospatial Analysis</div>
                  <div className="text-[#777777] text-[11px]">Spatial interpolation, QGIS, Folium, mineral zone modeling</div>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Database size={15} className="text-[#8AFF80] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[#E6E6E6] font-medium">Data Engineering</div>
                  <div className="text-[#777777] text-[11px]">Pandas, SQL (MySQL/Postgres), Power BI analytics</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
