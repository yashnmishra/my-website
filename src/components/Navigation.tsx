import React, { useEffect, useState } from 'react';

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

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -80;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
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
        scrollToSection(match.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // ScrollSpy observer
    const handleScroll = () => {
      const scrollPos = window.scrollY + 200;
      for (const item of navItems) {
        const el = document.getElementById(item.id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(item.id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <nav className="bg-[#0D0D0D]/90 backdrop-blur border-b border-[#2A2A2A] px-4 py-3 sticky top-[42px] z-30 font-mono text-xs">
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
                onClick={() => scrollToSection(item.id)}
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
