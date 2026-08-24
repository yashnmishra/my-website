import React, { useState, useEffect } from 'react';
import { Gamepad2, Terminal, ShieldAlert, Cpu, Layers, Boxes, Volume2, VolumeX } from 'lucide-react';
import { ArcadeGame } from './ArcadeGame';
import { DataMazeGame } from './DataMazeGame';
import { BrickBreakerGame } from './BrickBreakerGame';
import { StackProtocolGame } from './StackProtocolGame';
import { isAudioMuted, toggleAudioMute } from '../utils/arcadeAudio';

export const ArcadeSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'defense' | 'datamaze' | 'brickbreaker' | 'stackprotocol'>('defense');
  const [muted, setMuted] = useState(isAudioMuted());

  useEffect(() => {
    const handleTabCmd = (e: Event) => {
      const customEvt = e as CustomEvent;
      const game = customEvt.detail?.game;
      if (game === 'datamaze') {
        setActiveTab('datamaze');
      } else if (game === 'defense') {
        setActiveTab('defense');
      } else if (game === 'brickbreaker' || game === 'breakout' || game === 'brick') {
        setActiveTab('brickbreaker');
      } else if (game === 'stackprotocol' || game === 'tetris' || game === 'stack') {
        setActiveTab('stackprotocol');
      }
    };

    const handleSoundChange = (e: Event) => {
      const customEvt = e as CustomEvent;
      if (typeof customEvt.detail?.isMuted === 'boolean') {
        setMuted(customEvt.detail.isMuted);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'm' || e.key === 'M') && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        const nextMuted = toggleAudioMute();
        setMuted(nextMuted);
      }
    };

    window.addEventListener('arcade-tab-cmd', handleTabCmd);
    window.addEventListener('arcade-sound-change', handleSoundChange);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('arcade-tab-cmd', handleTabCmd);
      window.removeEventListener('arcade-sound-change', handleSoundChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleToggleSound = () => {
    const nextMuted = toggleAudioMute();
    setMuted(nextMuted);
  };

  return (
    <section id="arcade" className="py-12 px-4 sm:px-8 border-b border-[#2A2A2A] bg-gradient-to-b from-[#080808] to-[#0D0D0D]">
      <div className="max-w-4xl mx-auto space-y-6 font-mono">
        {/* Section Terminal Header Prompt */}
        <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3 text-sm text-[#777777]">
          <div className="flex items-center gap-2">
            <span className="text-[#8AFF80]">yash@portfolio:~$</span>
            <span className="text-[#E6E6E6] font-semibold">./play_minigame.sh</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={handleToggleSound}
              title="Toggle Arcade Sound Effects (M key)"
              className="flex items-center gap-1.5 text-xs text-[#E6E6E6] hover:text-[#8AFF80] border border-[#2A2A2A] hover:border-[#8AFF80]/50 bg-[#121212] px-2.5 py-1 rounded transition-all cursor-pointer"
            >
              {muted ? (
                <>
                  <VolumeX size={14} className="text-[#FF6B6B]" />
                  <span className="text-[11px] text-[#FF6B6B]">SOUND: OFF</span>
                </>
              ) : (
                <>
                  <Volume2 size={14} className="text-[#8AFF80]" />
                  <span className="text-[11px] text-[#8AFF80]">SOUND: ON</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-1.5 text-xs text-[#FFCC66]">
              <Gamepad2 size={15} />
              <span className="hidden sm:inline">RETRO_ARCADE_EXPERIMENTS</span>
            </div>
          </div>
        </div>

        {/* Tab Switcher Header Bar */}
        <div className="bg-[#0D0D0D] border border-[#2A2A2A] rounded-md p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#2A2A2A]/60 pb-3">
            <div>
              <div className="inline-block text-[10px] text-[#8AFF80] border border-[#8AFF80]/30 bg-[#8AFF80]/10 px-2 py-0.5 rounded uppercase tracking-wider mb-1">
                SYS.GAMES // BREAK_TIME
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#E6E6E6] flex items-center gap-2">
                <span>TERMINAL ARCADE EXPERIMENTS</span>
              </h2>
            </div>

            {/* Game Selector Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setActiveTab('defense')}
                className={`px-3 py-1.5 rounded text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                  activeTab === 'defense'
                    ? 'border-[#8AFF80] text-[#8AFF80] bg-[#8AFF80]/10 shadow-[0_0_10px_rgba(138,255,128,0.15)]'
                    : 'border-[#2A2A2A] text-[#777777] hover:text-[#E6E6E6] hover:border-[#5FAF5F]'
                }`}
              >
                <ShieldAlert size={14} />
                <span>01. SYSTEM DEFENSE</span>
              </button>

              <button
                onClick={() => setActiveTab('datamaze')}
                className={`px-3 py-1.5 rounded text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                  activeTab === 'datamaze'
                    ? 'border-[#38BDF8] text-[#38BDF8] bg-[#38BDF8]/10 shadow-[0_0_10px_rgba(56,189,248,0.15)]'
                    : 'border-[#2A2A2A] text-[#777777] hover:text-[#E6E6E6] hover:border-[#38BDF8]'
                }`}
              >
                <Cpu size={14} />
                <span>02. DATA MAZE</span>
              </button>

              <button
                onClick={() => setActiveTab('brickbreaker')}
                className={`px-3 py-1.5 rounded text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                  activeTab === 'brickbreaker'
                    ? 'border-[#FFCC66] text-[#FFCC66] bg-[#FFCC66]/10 shadow-[0_0_10px_rgba(255,204,102,0.15)]'
                    : 'border-[#2A2A2A] text-[#777777] hover:text-[#E6E6E6] hover:border-[#FFCC66]'
                }`}
              >
                <Layers size={14} />
                <span>03. BRICK BREAKER</span>
              </button>

              <button
                onClick={() => setActiveTab('stackprotocol')}
                className={`px-3 py-1.5 rounded text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                  activeTab === 'stackprotocol'
                    ? 'border-[#A78BFA] text-[#A78BFA] bg-[#A78BFA]/10 shadow-[0_0_10px_rgba(167,139,250,0.15)]'
                    : 'border-[#2A2A2A] text-[#777777] hover:text-[#E6E6E6] hover:border-[#A78BFA]'
                }`}
              >
                <Boxes size={14} />
                <span>04. STACK PROTOCOL</span>
              </button>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#777777] font-sans-body leading-relaxed">
            {activeTab === 'defense'
              ? 'Pilot your green vessel to defend the terminal node architecture from rogue packet invaders.'
              : activeTab === 'datamaze'
              ? 'Navigate digital network corridors, harvest data packets, and activate system overrides to purge security processes.'
              : activeTab === 'brickbreaker'
              ? 'Control the deflector paddle, break security matrix blocks, harvest power-up modules, and purge system firewalls.'
              : 'Organize incoming data structure blocks in system memory, clear completed rows, and prevent stack overflow!'}
          </p>
        </div>

        {/* Selected Game Canvas Component */}
        {activeTab === 'defense' ? (
          <ArcadeGame />
        ) : activeTab === 'datamaze' ? (
          <DataMazeGame />
        ) : activeTab === 'brickbreaker' ? (
          <BrickBreakerGame />
        ) : (
          <StackProtocolGame />
        )}

        {/* Section Footer / Keyboard hint */}
        <div className="flex items-center justify-between text-[11px] text-[#777777] pt-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Terminal size={12} className="text-[#8AFF80]" />
            <span>
              Tip: Type <strong className="text-[#8AFF80]">play</strong>, <strong className="text-[#38BDF8]">datamaze</strong>, <strong className="text-[#FFCC66]">brickbreaker</strong>, or <strong className="text-[#A78BFA]">stackprotocol</strong> in CLI terminal anytime.
            </span>
            <span className="text-[#FFCC66] border-l border-[#2A2A2A] pl-2">
              Press <kbd className="px-1 py-0.5 bg-[#1A1A1A] border border-[#333] rounded text-[10px] text-[#E6E6E6]">M</kbd> to toggle audio.
            </span>
          </div>
          <span className="hidden sm:inline text-[#FFCC66]">[SYS_STATUS: ONLINE]</span>
        </div>
      </div>
    </section>
  );
};
