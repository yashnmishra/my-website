import React, { useEffect, useState } from 'react';
import { useGSAP, ScrollTrigger, scrollToSection } from '../utils/smoothScroll';

interface NavItem {
  key: string;
  num: string;
  label: string;
  id: string;
}

const navItems: NavItem[] = [
  { key: '1', num: '01', label: 'about/', id: 'about' },
  { key: '2', num: '02', label: 'experience/', id: 'experience' },
  { key: '3', num: '03', label: 'projects/', id: 'projects' },
  { key: '4', num: '04', label: 'skills/', id: 'skills' },
  { key: '5', num: '05', label: 'education/', id: 'education' },
  { key: '6', num: '06', label: 'certifications/', id: 'certifications' },
  { key: '7', num: '07', label: 'arcade/', id: 'arcade' },
  { key: '8', num: '08', label: 'contact/', id: 'contact' },
];

export const Navigation: React.FC = () => {
  const [activeSection, setActiveSection] = useState('about');

  const handleNavigate = (id: string) => {
    setActiveSection(id);
    scrollToSection(id);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept keypress if user is typing in an input or textarea
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      const match = navItems.find((item) => item.key === e.key);
      if (match) {
        setActiveSection(match.id);
        scrollToSection(match.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // ScrollSpy powered by GSAP ScrollTrigger (matches top-to-bottom section order)
  useGSAP(() => {
    navItems.forEach((item) => {
      const el = document.getElementById(item.id);
      if (!el) return;

      ScrollTrigger.create({
        id: `nav-spy-${item.id}`,
        trigger: el,
        start: 'top 35%',
        end: 'bottom 35%',
        refreshPriority: -1,
        onEnter: () => setActiveSection(item.id),
        onEnterBack: () => setActiveSection(item.id),
      });
    });
  }, []);

  return (
    <nav className="bg-[#0D0D0D]/90 backdrop-blur border-b border-[#2A2A2A] px-4 py-3 font-mono text-xs">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 overflow-x-auto no-scrollbar">
        {/* Directory Prompt */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[#8AFF80]">yash@portfolio:~$</span>
          <span className="text-[#E6E6E6]">ls</span>
        </div>

        {/* Directory Links */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 overflow-x-auto pb-1 md:pb-0">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`px-2 py-1 rounded transition-all cursor-pointer flex items-center gap-1 border ${
                  isActive
                    ? 'border-[#5FAF5F] text-[#8AFF80] bg-[#8AFF80]/10 font-medium shadow-[0_0_8px_rgba(138,255,128,0.1)]'
                    : 'border-transparent text-[#777777] hover:text-[#E6E6E6] hover:border-[#2A2A2A]'
                }`}
              >
                <span className="text-[#FFCC66] text-[10px]">{item.num}_</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Keyboard shortcut hint */}
        <div className="hidden xl:block text-[10px] text-[#777777] shrink-0">
          [Press <span className="text-[#FFCC66]">1-8</span> to navigate]
        </div>
      </div>
    </nav>
  );
};
