import React from 'react';
import { Monitor, Terminal as TerminalIcon, ShieldCheck } from 'lucide-react';

interface TerminalHeaderProps {
  crtEnabled: boolean;
  onToggleCRT: () => void;
}

export const TerminalHeader: React.FC<TerminalHeaderProps> = ({
  crtEnabled,
  onToggleCRT,
}) => {
  return (
    <header className="bg-[#0D0D0D] border-b border-[#2A2A2A] px-4 py-2.5 flex items-center justify-between select-none sticky top-0 z-40 rounded-t-lg">
      {/* Upper Left Window Controls */}
      <div className="flex items-center gap-2">
        <span className="w-3 h-3 rounded-full bg-[#FF6B6B]/80 inline-block hover:opacity-100 transition-opacity cursor-pointer" title="Close Session"></span>
        <span className="w-3 h-3 rounded-full bg-[#FFCC66]/80 inline-block hover:opacity-100 transition-opacity cursor-pointer" title="Minimize Window"></span>
        <span className="w-3 h-3 rounded-full bg-[#8AFF80]/80 inline-block hover:opacity-100 transition-opacity cursor-pointer" title="Maximize Window"></span>
        
        <div className="hidden sm:flex items-center gap-2 ml-3 pl-3 border-l border-[#2A2A2A] text-xs text-[#777777]">
          <TerminalIcon size={14} className="text-[#8AFF80]" />
          <span className="text-[#E6E6E6] font-mono">yash@portfolio:~</span>
        </div>
      </div>

      {/* Middle/Center Info */}
      <div className="hidden lg:flex items-center gap-4 text-[11px] text-[#777777] font-mono">
        <span className="flex items-center gap-1.5 text-[#5FAF5F]">
          <ShieldCheck size={12} />
          <span>SYS.STATUS: <strong className="text-[#8AFF80]">ONLINE</strong></span>
        </span>
        <span className="text-[#2A2A2A]">|</span>
        <span>BUILD: <strong className="text-[#E6E6E6]">2026.08</strong></span>
        <span className="text-[#2A2A2A]">|</span>
        <span>LOCATION: <strong className="text-[#FFCC66]">NAGPUR, IN</strong></span>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleCRT}
          className={`text-xs px-2.5 py-1 rounded border transition-all flex items-center gap-1.5 cursor-pointer ${
            crtEnabled
              ? 'border-[#5FAF5F] text-[#8AFF80] bg-[#8AFF80]/10 shadow-[0_0_10px_rgba(138,255,128,0.15)]'
              : 'border-[#2A2A2A] text-[#777777] hover:text-[#E6E6E6] bg-transparent'
          }`}
          title="Toggle CRT Screen Scanline Effects"
        >
          <Monitor size={13} />
          <span>CRT: {crtEnabled ? 'ON' : 'OFF'}</span>
        </button>
      </div>
    </header>
  );
};
