import React, { useEffect, useRef, useState, useCallback } from 'react';
import asciiArtText from '../../assets/ascii-art.txt?raw';
import { Terminal, RefreshCw, Palette, Eye } from 'lucide-react';

export type ColorMode = 'GREEN' | 'MONO' | 'AMBER';
export type DensityMode = 'LOW' | 'MEDIUM' | 'HIGH';
export type RenderMode = 'ASCII' | 'PARTICLE';

interface Particle {
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  size: number;
  brightness: number;
  char: string;
  seed: number;
  delay: number;
}

const getCharBrightness = (c: string): number => {
  switch (c) {
    case '@': case '%': case '#': return 1.0;
    case '*': case '+': case '=': return 0.85;
    case ':': case '-': case ';': return 0.6;
    case '.': case '·': return 0.4;
    default: return 0.55;
  }
};

export const DynamicAsciiPortrait: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [colorMode, setColorMode] = useState<ColorMode>('GREEN');
  const [densityMode, setDensityMode] = useState<DensityMode>('HIGH');
  const [renderMode, setRenderMode] = useState<RenderMode>('ASCII');
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [statusLog, setStatusLog] = useState<string>('PORTRAIT_READY');

  // References to keep animation state outside React render loop
  const particlesRef = useRef<Particle[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({ x: -1000, y: -1000, active: false });
  const animStartTimeRef = useRef<number>(0);
  const scatterUntilRef = useRef<number>(0);

  // Check prefers-reduced-motion
  const prefersReducedMotion = useRef<boolean>(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  // Parse ascii-art.txt and generate particle positions
  const generateParticles = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cssWidth = canvas.clientWidth || 360;
    const cssHeight = canvas.clientHeight || 440;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = cssWidth * dpr;
    canvas.height = cssHeight * dpr;

    const lines = asciiArtText.split(/\r?\n/);
    const totalRows = lines.length;
    let maxCols = 0;
    for (const l of lines) {
      if (l.length > maxCols) maxCols = l.length;
    }

    if (maxCols === 0 || totalRows === 0) return;

    const marginX = cssWidth * 0.05;
    const marginY = cssHeight * 0.05;
    const availableW = cssWidth - marginX * 2;
    const availableH = cssHeight - marginY * 2;

    const allCandidates: Array<{ x: number; y: number; char: string; brightness: number }> = [];

    for (let r = 0; r < totalRows; r++) {
      const line = lines[r];
      for (let c = 0; c < line.length; c++) {
        const char = line[c];
        if (char && char !== ' ' && char !== '\r') {
          const targetX = marginX + (c / maxCols) * availableW;
          const targetY = marginY + (r / totalRows) * availableH;
          const brightness = getCharBrightness(char);
          allCandidates.push({ x: targetX, y: targetY, char, brightness });
        }
      }
    }

    // Filter candidates based on density mode
    let selected = allCandidates;
    if (densityMode === 'LOW') {
      selected = allCandidates.filter((_, idx) => idx % 2 === 0);
    } else if (densityMode === 'MEDIUM') {
      selected = allCandidates.filter((_, idx) => idx % 4 !== 0);
    }

    const newParticles: Particle[] = selected.map((cand) => {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * Math.max(cssWidth, cssHeight) + 180;
      const startX = cssWidth / 2 + Math.cos(angle) * dist;
      const startY = cssHeight / 2 + Math.sin(angle) * dist;

      return {
        x: prefersReducedMotion.current ? cand.x : startX,
        y: prefersReducedMotion.current ? cand.y : startY,
        startX,
        startY,
        targetX: cand.x,
        targetY: cand.y,
        vx: 0,
        vy: 0,
        size: densityMode === 'HIGH' ? 1.8 : densityMode === 'MEDIUM' ? 2.4 : 3.0,
        brightness: cand.brightness,
        char: cand.char,
        seed: Math.random() * 1000,
        delay: Math.random() * 0.7,
      };
    });

    particlesRef.current = newParticles;
    animStartTimeRef.current = performance.now();
  }, [densityMode]);

  // Initial load simulation for visual terminal styling
  useEffect(() => {
    let isMounted = true;
    let progress = 0;
    const interval = setInterval(() => {
      progress += 25;
      if (progress <= 100 && isMounted) {
        setLoadProgress(progress);
      } else {
        clearInterval(interval);
        if (isMounted) {
          setIsLoaded(true);
          generateParticles();
        }
      }
    }, 60);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [generateParticles]);

  // Re-generate particles when density changes
  useEffect(() => {
    if (isLoaded) {
      generateParticles();
    }
  }, [densityMode, isLoaded, generateParticles]);

  // Custom Event listener for CLI commands (`portrait --mode amber`, etc.)
  useEffect(() => {
    const handleCliCommand = (e: Event) => {
      const customEvt = e as CustomEvent<{ action: string; value?: string }>;
      const { action, value } = customEvt.detail || {};

      if (action === 'mode' && value) {
        const upper = value.toUpperCase();
        if (upper === 'GREEN' || upper === 'MONO' || upper === 'AMBER') {
          setColorMode(upper as ColorMode);
        }
      } else if (action === 'density' && value) {
        const upper = value.toUpperCase();
        if (upper === 'LOW' || upper === 'MEDIUM' || upper === 'HIGH') {
          setDensityMode(upper as DensityMode);
        }
      } else if (action === 'ascii') {
        setRenderMode('ASCII');
      } else if (action === 'particles') {
        setRenderMode('PARTICLE');
      } else if (action === 'reset') {
        setColorMode('GREEN');
        setDensityMode('HIGH');
        setRenderMode('ASCII');
        triggerScatter();
      }
    };

    window.addEventListener('ascii-portrait-cmd', handleCliCommand);
    return () => window.removeEventListener('ascii-portrait-cmd', handleCliCommand);
  }, []);

  // Main Canvas Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let running = true;

    const render = (now: number) => {
      if (!running) return;

      const cssWidth = canvas.clientWidth || 360;
      const cssHeight = canvas.clientHeight || 440;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      ctx.save();
      ctx.scale(dpr, dpr);

      // Dark terminal background reset
      ctx.fillStyle = '#0D0D0D';
      ctx.fillRect(0, 0, cssWidth, cssHeight);

      const elapsedSec = (now - animStartTimeRef.current) / 1000;
      const particles = particlesRef.current;
      const mouse = mouseRef.current;
      const isScatterActive = now < scatterUntilRef.current;

      // Color Palette Definition
      let mainColor = '#8AFF80';
      if (colorMode === 'MONO') {
        mainColor = '#FFFFFF';
      } else if (colorMode === 'AMBER') {
        mainColor = '#FFCC66';
      }

      ctx.font = '10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (prefersReducedMotion.current) {
          p.x = p.targetX;
          p.y = p.targetY;
        } else {
          // 1. Initial Entrance Interpolation
          const pProgress = Math.max(0, Math.min(1, (elapsedSec - p.delay) / 1.6));
          const easeProgress = 1 - Math.pow(1 - pProgress, 3); // easeOutCubic

          const currentBaseX = p.startX + (p.targetX - p.startX) * easeProgress;
          const currentBaseY = p.startY + (p.targetY - p.startY) * easeProgress;

          // 2. Subtle Continuous Drift / Breathing Movement
          const driftX = Math.sin(now * 0.0015 + p.seed) * 1.2;
          const driftY = Math.cos(now * 0.0015 + p.seed * 1.3) * 1.2;

          let desiredX = currentBaseX + driftX;
          let desiredY = currentBaseY + driftY;

          // 3. Click Scatter Physics Pulse
          if (isScatterActive) {
            desiredX += Math.sin(p.seed * 99) * 45;
            desiredY += Math.cos(p.seed * 77) * 45;
          }

          // 4. Mouse Radial Interaction
          if (mouse.active) {
            const dx = desiredX - mouse.x;
            const dy = desiredY - mouse.y;
            const dist = Math.hypot(dx, dy);
            const radius = 95;

            if (dist < radius && dist > 0) {
              const force = (1 - dist / radius) * 32;
              const angle = Math.atan2(dy, dx);
              desiredX += Math.cos(angle) * force;
              desiredY += Math.sin(angle) * force;
            }
          }

          // Smooth Lerp towards target
          p.x += (desiredX - p.x) * 0.14;
          p.y += (desiredY - p.y) * 0.14;
        }

        // Draw particle based on Render Mode
        const alpha = Math.min(p.brightness * 1.1 + 0.15, 1.0);
        ctx.fillStyle = mainColor;
        ctx.globalAlpha = alpha;

        if (renderMode === 'ASCII') {
          ctx.fillText(p.char, p.x, p.y);
        } else {
          if (p.brightness > 0.7) {
            ctx.shadowBlur = 4;
            ctx.shadowColor = mainColor;
          } else {
            ctx.shadowBlur = 0;
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1.0;
      ctx.restore();

      animationFrameRef.current = requestAnimationFrame(render);
    };

    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      running = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [colorMode, renderMode]);

  // Click-to-scatter function
  const triggerScatter = () => {
    scatterUntilRef.current = performance.now() + 750;
    setStatusLog('PARTICLES_DISPERSED');
    setTimeout(() => setStatusLog('RECONSTRUCTING...'), 350);
    setTimeout(() => {
      setStatusLog('PORTRAIT_READY');
    }, 750);
  };

  // Mouse Interaction handlers
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  const handleMouseLeave = () => {
    mouseRef.current.active = false;
  };

  // ResizeObserver for responsiveness
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const ro = new ResizeObserver(() => {
      if (isLoaded) {
        generateParticles();
      }
    });

    ro.observe(container);
    return () => ro.disconnect();
  }, [isLoaded, generateParticles]);

  return (
    <div
      ref={containerRef}
      className="w-full max-w-[440px] mx-auto bg-[#0D0D0D] border border-[#2A2A2A] rounded-md p-3 sm:p-4 space-y-3 font-mono shadow-2xl relative select-none"
    >
      {/* Terminal Window Top Bar */}
      <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-2.5 text-xs">
        <div className="flex items-center gap-2">
          <Terminal size={14} className="text-[#8AFF80]" />
          <span className="text-[#8AFF80] font-bold">yash@portfolio:~$</span>
          <span className="text-[#E6E6E6] hidden sm:inline">./render_portrait.sh</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px]">
          <span className="w-2 h-2 rounded-full bg-[#8AFF80] animate-ping"></span>
          <span className="text-[#5FAF5F] font-semibold">{statusLog}</span>
        </div>
      </div>

      {/* Main Canvas Frame */}
      <div className="relative aspect-[3/4] w-full bg-[#080808] border border-[#1A1A1A] rounded overflow-hidden group cursor-pointer">
        {/* Loading Overlay */}
        {!isLoaded && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0D0D0D] text-xs space-y-3 p-4">
            <div className="text-[#8AFF80] font-bold flex items-center gap-2">
              <RefreshCw size={14} className="animate-spin" />
              <span>loading ascii-art.txt...</span>
            </div>
            <div className="w-full max-w-[200px] bg-[#1A1A1A] h-2 rounded-full overflow-hidden border border-[#2A2A2A]">
              <div
                className="bg-[#8AFF80] h-full transition-all duration-150"
                style={{ width: `${loadProgress}%` }}
              ></div>
            </div>
            <div className="text-[10px] text-[#777777]">parsing ASCII vector matrix... {loadProgress}%</div>
          </div>
        )}

        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={triggerScatter}
          aria-label="Dynamic ASCII portrait of Yash Navin Mishra"
          className="w-full h-full block"
        />

        {/* Hover Hint Overlay */}
        <div className="absolute bottom-2 left-2 right-2 px-2 py-1 bg-[#0D0D0D]/80 border border-[#2A2A2A] rounded text-[10px] text-[#777777] backdrop-blur opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-between pointer-events-none">
          <span>[HOVER TO DISPLACE]</span>
          <span>[CLICK TO SCATTER]</span>
        </div>
      </div>

      {/* Terminal Metadata Footer Line */}
      <div className="flex items-center justify-between text-[11px] text-[#777777] px-1 pt-1 border-t border-[#1A1A1A]">
        <div className="flex items-center gap-2">
          <span className="text-[#5FAF5F]">STATUS: ONLINE</span>
          <span>•</span>
          <span className="text-[#E6E6E6]">{renderMode}</span>
        </div>
        <div className="text-[10px] text-[#777777]">SOURCE: ascii-art.txt</div>
      </div>

      {/* Interactive Controls */}
      <div className="space-y-2 pt-1 border-t border-[#2A2A2A]">
        {/* Color Mode Selector */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#777777] flex items-center gap-1 text-[11px]">
            <Palette size={12} className="text-[#FFCC66]" />
            COLOR:
          </span>
          <div className="flex items-center gap-1">
            {(['MONO', 'GREEN', 'AMBER'] as ColorMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setColorMode(mode)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-all cursor-pointer ${
                  colorMode === mode
                    ? mode === 'GREEN'
                      ? 'border-[#5FAF5F] text-[#8AFF80] bg-[#8AFF80]/10'
                      : mode === 'AMBER'
                      ? 'border-[#FFCC66] text-[#FFCC66] bg-[#FFCC66]/10'
                      : 'border-[#E6E6E6] text-[#E6E6E6] bg-[#E6E6E6]/10'
                    : 'border-[#2A2A2A] text-[#777777] hover:text-[#E6E6E6]'
                }`}
              >
                [{mode}]
              </button>
            ))}
          </div>
        </div>

        {/* Render Type & Density Selectors */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setRenderMode(renderMode === 'ASCII' ? 'PARTICLE' : 'ASCII')}
              className="px-2 py-0.5 rounded text-[10px] font-bold border border-[#2A2A2A] text-[#8AFF80] hover:border-[#5FAF5F] bg-[#1A1A1A] flex items-center gap-1 cursor-pointer"
            >
              <Eye size={10} />
              <span>{renderMode === 'ASCII' ? 'PARTICLE MODE' : 'ASCII MODE'}</span>
            </button>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-[#777777] text-[10px] mr-1 hidden sm:inline">DENSITY:</span>
            {(['LOW', 'MEDIUM', 'HIGH'] as DensityMode[]).map((den) => (
              <button
                key={den}
                onClick={() => setDensityMode(den)}
                className={`px-1.5 py-0.5 rounded text-[9px] font-bold border transition-all cursor-pointer ${
                  densityMode === den
                    ? 'border-[#8AFF80] text-[#8AFF80] bg-[#8AFF80]/10'
                    : 'border-[#2A2A2A] text-[#777777] hover:text-[#E6E6E6]'
                }`}
              >
                {den}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
