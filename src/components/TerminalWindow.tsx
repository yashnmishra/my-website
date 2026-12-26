import React, { useLayoutEffect, useRef, useState } from 'react';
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
import { gsap, useGSAP, ScrollTrigger, initLenis } from '../utils/smoothScroll';

interface TerminalWindowProps {
  crtEnabled: boolean;
  onToggleCRT: () => void;
}

export const TerminalWindow: React.FC<TerminalWindowProps> = ({ crtEnabled, onToggleCRT }) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const topChromeRef = useRef<HTMLDivElement>(null);
  const bottomChromeRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [topOffset, setTopOffset] = useState(96);
  const [bottomOffset, setBottomOffset] = useState(220);

  useLayoutEffect(() => {
    const measureChrome = () => {
      if (topChromeRef.current) {
        setTopOffset(topChromeRef.current.offsetHeight);
      }
      if (bottomChromeRef.current) {
        setBottomOffset(bottomChromeRef.current.offsetHeight);
      }
    };

    measureChrome();

    const observer = new ResizeObserver(measureChrome);
    if (topChromeRef.current) observer.observe(topChromeRef.current);
    if (bottomChromeRef.current) observer.observe(bottomChromeRef.current);

    return () => observer.disconnect();
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      const createProgressTween = () => {
        if (!progressBarRef.current) return;
        gsap.to(progressBarRef.current, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            start: 0,
            end: 'max',
            scrub: true,
          },
        });
      };

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const destroyLenis = initLenis();
        createProgressTween();
        return destroyLenis;
      });

      mm.add('(prefers-reduced-motion: reduce)', () => {
        createProgressTween();
      });

      const contentEl = contentRef.current;
      let refreshTimer: number | undefined;
      let contentObserver: ResizeObserver | undefined;

      if (contentEl) {
        contentObserver = new ResizeObserver(() => {
          window.clearTimeout(refreshTimer);
          refreshTimer = window.setTimeout(() => {
            ScrollTrigger.refresh();
          }, 100);
        });
        contentObserver.observe(contentEl);
      }

      ScrollTrigger.refresh();

      return () => {
        window.clearTimeout(refreshTimer);
        contentObserver?.disconnect();
        mm.revert();
      };
    },
    { scope: wrapperRef }
  );

  return (
    <>
      {/* Fixed Top Application Chrome */}
      <div
        ref={topChromeRef}
        data-fixed-top-chrome
        className="fixed top-0 left-0 right-0 z-40 px-0 md:px-4 lg:px-6 pointer-events-none"
      >
        <div className="w-full max-w-[1300px] mx-auto border-0 md:border-x border-[#2A2A2A] bg-[#0D0D0D] shadow-[0_8px_30px_rgba(0,0,0,0.65)] pointer-events-auto overflow-hidden">
          <TerminalHeader crtEnabled={crtEnabled} onToggleCRT={onToggleCRT} />
          <Navigation />
          <div className="h-[2px] w-full bg-[#1A1A1A] overflow-hidden" aria-hidden="true">
            <div
              ref={progressBarRef}
              className="h-full w-full bg-[#8AFF80] origin-left shadow-[0_0_8px_rgba(138,255,128,0.6)]"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>
      </div>

      {/* Main Scrollable Content */}
      <div ref={wrapperRef} className="relative z-10">
        <div ref={contentRef}>
          <div className="px-0 md:px-4 lg:px-6 min-h-screen flex justify-center items-start">
            <div
              className="w-full max-w-[1300px] mx-auto min-h-screen border-0 md:border-x border-[#2A2A2A] bg-[#0D0D0D] shadow-[0_0_50px_rgba(0,0,0,0.8)] flex flex-col justify-between"
              style={{ paddingTop: topOffset, paddingBottom: bottomOffset }}
            >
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

              {/* Terminal Footer */}
              <Footer />
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Bottom Interactive CLI Chrome */}
      <div
        ref={bottomChromeRef}
        data-fixed-bottom-chrome
        className="fixed bottom-0 left-0 right-0 z-40 px-0 md:px-4 lg:px-6 pointer-events-none"
      >
        <div className="w-full max-w-[1300px] mx-auto border-0 md:border-x border-[#2A2A2A] bg-[#0D0D0D] shadow-[0_-8px_30px_rgba(0,0,0,0.65)] pointer-events-auto overflow-hidden">
          <InteractiveTerminal onToggleCRT={onToggleCRT} />
        </div>
      </div>
    </>
  );
};
