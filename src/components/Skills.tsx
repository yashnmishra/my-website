import React, { useState } from 'react';
import { resumeData, type SkillCategory } from '../data/resume';
import { ChevronDown, ChevronRight, FolderTree, Code, Database, Cpu, Cloud, Compass } from 'lucide-react';


export const Skills: React.FC = () => {
  // All categories open by default
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({
    LANGUAGES: true,
    'FRAMEWORKS / TOOLS': true,
    LIBRARIES: true,
    DATABASES: true,
    'PLATFORMS / CLOUD': true,
    'CORE CONCEPTS': true,
  });

  const toggleCategory = (cat: string) => {
    setOpenCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'LANGUAGES':
        return <Code size={15} className="text-[#8AFF80]" />;
      case 'DATABASES':
        return <Database size={15} className="text-[#FFCC66]" />;
      case 'PLATFORMS / CLOUD':
        return <Cloud size={15} className="text-[#8AFF80]" />;
      case 'CORE CONCEPTS':
        return <Cpu size={15} className="text-[#FFCC66]" />;
      default:
        return <Compass size={15} className="text-[#5FAF5F]" />;
    }
  };

  return (
    <section id="skills" className="py-12 px-4 sm:px-8 border-b border-[#2A2A2A]">
      <div className="max-w-4xl mx-auto space-y-6 font-mono">
        {/* Section Header */}
        <div className="flex items-center gap-2 text-sm text-[#777777] border-b border-[#2A2A2A] pb-3">
          <span className="text-[#8AFF80]">yash@portfolio:~$</span>
          <span className="text-[#E6E6E6] font-semibold">./skills --list</span>
        </div>

        {/* Section Title */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl sm:text-3xl font-bold font-editorial text-[#E6E6E6] flex items-center gap-2">
            <FolderTree size={22} className="text-[#8AFF80]" />
            <span>Technical Skills Tree</span>
          </h2>
          <span className="text-xs text-[#8AFF80] border border-[#8AFF80]/30 bg-[#8AFF80]/10 px-2.5 py-0.5 rounded">
            TREE_VIEW: EXPANDABLE
          </span>
        </div>

        {/* Tree Container */}
        <div className="bg-[#0D0D0D] border border-[#2A2A2A] rounded-md p-5 sm:p-6 space-y-4">
          <div className="text-xs text-[#777777] pb-2 border-b border-[#2A2A2A] flex items-center justify-between">
            <span>ROOT: /home/yash/skills</span>
            <span>Click headers to expand/collapse</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {resumeData.skills.map((cat: SkillCategory) => {
              const isOpen = !!openCategories[cat.category];
              return (
                <div key={cat.category} className="space-y-2 border border-[#2A2A2A] rounded p-3 bg-[#080808]">
                  {/* Category Header */}
                  <button
                    onClick={() => toggleCategory(cat.category)}
                    className="w-full flex items-center justify-between text-xs sm:text-sm font-bold text-[#E6E6E6] hover:text-[#8AFF80] transition-colors cursor-pointer select-none"
                  >
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(cat.category)}
                      <span>{cat.category}</span>
                    </div>
                    {isOpen ? (
                      <ChevronDown size={14} className="text-[#8AFF80]" />
                    ) : (
                      <ChevronRight size={14} className="text-[#777777]" />
                    )}
                  </button>

                  {/* Tree Branches */}
                  {isOpen && (
                    <div className="pt-2 pl-2 space-y-1 text-xs text-[#E6E6E6] border-l border-[#2A2A2A]">
                      {cat.items.map((item, idx) => {
                        const isLast = idx === cat.items.length - 1;
                        const prefix = isLast ? '└── ' : '├── ';
                        return (
                          <div key={item.name} className="flex flex-col">
                            <div className="flex items-center gap-1.5 hover:text-[#8AFF80] transition-colors">
                              <span className="text-[#5FAF5F]">{prefix}</span>
                              <span className="font-semibold">{item.name}</span>
                              {item.level && (
                                <span className="text-[10px] px-1.5 py-0.2 rounded border border-[#FFCC66]/40 text-[#FFCC66] bg-[#FFCC66]/10 font-mono">
                                  [{item.level}]
                                </span>
                              )}
                            </div>

                            {/* Sub items if any */}
                            {item.subItems && (
                              <div className="pl-6 space-y-1 text-[11px] text-[#777777]">
                                {item.subItems.map((sub) => (
                                  <div key={sub} className="flex items-center gap-1">
                                    <span className="text-[#5FAF5F]">└── </span>
                                    <span className="text-[#8AFF80]">{sub}</span>
                                  </div>
                                ))}
                              </div>
                            )}

                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
