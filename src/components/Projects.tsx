import React, { useState } from 'react';
import { resumeData, type ProjectItem } from '../data/resume';
import { Folder, Terminal, ChevronRight, Layers, ExternalLink } from 'lucide-react';


export const Projects: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(resumeData.projects[0]);
  const [inspectedSlug, setInspectedSlug] = useState<string | null>(resumeData.projects[0].slug);

  return (
    <section id="projects" className="py-12 px-4 sm:px-8 border-b border-[#2A2A2A]">
      <div className="max-w-4xl mx-auto space-y-6 font-mono">
        {/* Section Header */}
        <div className="flex items-center gap-2 text-sm text-[#777777] border-b border-[#2A2A2A] pb-3">
          <span className="text-[#8AFF80]">yash@portfolio:~$</span>
          <span className="text-[#E6E6E6] font-semibold">ls -la ./projects</span>
        </div>

        {/* Section Title */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl sm:text-3xl font-bold font-editorial text-[#E6E6E6] flex items-center gap-2">
            <Folder size={22} className="text-[#FFCC66]" />
            <span>Featured AI & Software Repositories</span>
          </h2>
          <span className="text-xs text-[#FFCC66] border border-[#FFCC66]/30 bg-[#FFCC66]/10 px-2.5 py-0.5 rounded">
            COUNT: {resumeData.projects.length} REPOS
          </span>
        </div>

        {/* Project Explorer Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Repo Cards */}
          <div className="lg:col-span-7 space-y-4">
            {resumeData.projects.map((project) => {
              const isSelected = inspectedSlug === project.slug;
              return (
                <div
                  key={project.id}
                  onClick={() => {
                    setSelectedProject(project);
                    setInspectedSlug(project.slug);
                  }}
                  className={`bg-[#0D0D0D] border rounded-md p-5 transition-all cursor-pointer relative ${
                    isSelected
                      ? 'border-[#8AFF80] shadow-[0_0_12px_rgba(138,255,128,0.12)]'
                      : 'border-[#2A2A2A] hover:border-[#5FAF5F]/60 hover:bg-[#121212]'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2 text-xs text-[#FFCC66]">
                      <Folder size={14} className="text-[#FFCC66]" />
                      <span className="font-bold">{project.slug}/</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded border border-[#5FAF5F]/40 text-[#8AFF80] bg-[#8AFF80]/5">
                      [{project.status}]
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-[#E6E6E6] mb-1 flex items-center justify-between">
                    <span>{project.title}</span>
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs text-[#8AFF80] hover:underline flex items-center gap-1 bg-[#8AFF80]/10 border border-[#5FAF5F]/40 px-2 py-0.5 rounded"
                      >
                        <ExternalLink size={12} />
                        <span>GitHub</span>
                      </a>
                    )}
                  </h3>

                  <div className="text-xs text-[#777777] mb-3">{project.category}</div>

                  <p className="text-xs sm:text-sm text-[#E6E6E6] font-sans-body mb-4 line-clamp-2">
                    {project.description}
                  </p>

                  {/* Tech Stack Pills */}
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#2A2A2A]">
                    {project.stack.map((tech, i) => (
                      <span
                        key={i}
                        className="text-[11px] px-2 py-0.5 rounded bg-[#1A1A1A] text-[#8AFF80] border border-[#2A2A2A]"
                      >
                        {tech}
                      </span>
                    ))}
                    {project.accuracy && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-[#FFCC66]/10 text-[#FFCC66] border border-[#FFCC66]/30 font-bold ml-auto">
                        ACC: {project.accuracy}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Live Terminal Inspector */}
          <div className="lg:col-span-5 bg-[#0D0D0D] border border-[#2A2A2A] rounded-md p-5 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3 mb-4">
                <div className="flex items-center gap-2 text-xs text-[#5FAF5F]">
                  <Terminal size={14} />
                  <span>INSPECT_METADATA.SH</span>
                </div>
                <span className="text-[10px] text-[#777777]">CLI_MODE</span>
              </div>

              {selectedProject ? (
                <div className="space-y-4 text-xs font-mono">
                  <div className="bg-[#080808] p-3 rounded border border-[#2A2A2A] space-y-1 text-[#8AFF80]">
                    <div>$ cd {selectedProject.slug}</div>
                    <div>$ git status</div>
                    <div className="text-[#777777]">Loading repository manifest...</div>
                    <div className="text-[#FFCC66]">[STATUS] {selectedProject.status}</div>
                    {selectedProject.githubUrl && (
                      <div className="pt-1 text-[11px] text-[#8AFF80] truncate">
                        $ git remote origin: {selectedProject.githubUrl}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="text-[#FFCC66] font-semibold text-xs flex items-center gap-1">
                      <Layers size={13} />
                      <span>REPOSITORY_FEATURES</span>
                    </div>
                    <ul className="space-y-1 text-xs text-[#E6E6E6]">
                      {selectedProject.features.map((feat, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <ChevronRight size={12} className="text-[#8AFF80] shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {selectedProject.model && (
                    <div className="pt-2 border-t border-[#2A2A2A] flex items-center justify-between text-xs">
                      <span className="text-[#777777]">ML MODEL:</span>
                      <span className="text-[#8AFF80] font-bold">{selectedProject.model}</span>
                    </div>
                  )}

                  {selectedProject.githubUrl && (
                    <div className="pt-3 border-t border-[#2A2A2A]">
                      <a
                        href={selectedProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 w-full py-2 bg-[#8AFF80]/10 hover:bg-[#8AFF80]/20 border border-[#5FAF5F] text-[#8AFF80] font-bold rounded transition-colors text-xs"
                      >
                        <ExternalLink size={14} />
                        <span>OPEN REPOSITORY ON GITHUB</span>
                      </a>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-xs text-[#777777] italic text-center py-10">
                  Select a repository to inspect code metadata.
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[#2A2A2A] text-[11px] text-[#777777] flex items-center justify-between">
              <span>Source verified</span>
              <span className="text-[#5FAF5F]">YASH_NAVIN_MISHRA</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
