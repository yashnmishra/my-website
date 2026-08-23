import React from 'react';
import { TerminalHeader } from './TerminalHeader';
import { Navigation } from './Navigation';
import { Hero } from './Hero';
import { About } from './About';
import { Experience } from './Experience';
import { Projects } from './Projects';
import { Skills } from './Skills';
import { Education } from './Education';
import { Certifications } from './Certifications';
import { ResumeSection } from './ResumeSection';
import { ArcadeSection } from './ArcadeSection';
import { ContactSection } from './ContactSection';
import { InteractiveTerminal } from './InteractiveTerminal';
import { Footer } from './Footer';

interface TerminalWindowProps {
  crtEnabled: boolean;
  onToggleCRT: () => void;
}

export const TerminalWindow: React.FC<TerminalWindowProps> = ({ crtEnabled, onToggleCRT }) => {
  return (
    <div className="w-full max-w-[1300px] mx-auto min-h-screen my-0 md:my-6 rounded-none md:rounded-lg border-0 md:border border-[#2A2A2A] bg-[#0D0D0D] shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col justify-between transition-all">
      {/* Top Application Window Bar */}
      <TerminalHeader crtEnabled={crtEnabled} onToggleCRT={onToggleCRT} />

      {/* Sticky Navigation */}
      <Navigation />

      {/* Main Content Sections */}
      <main className="flex-1 space-y-0">
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Education />
        <Certifications />
        <ResumeSection />
        <ArcadeSection />
        <ContactSection />
      </main>

      {/* Interactive Bottom CLI Terminal */}
      <InteractiveTerminal onToggleCRT={onToggleCRT} />

      {/* Terminal Footer */}
      <Footer />
    </div>
  );
};
