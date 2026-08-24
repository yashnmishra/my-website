import React, { useState, useRef, useEffect } from 'react';
import { Terminal as TerminalIcon, CornerDownLeft, Trash2, ChevronUp, ChevronDown } from 'lucide-react';
import resumePdf from '../../assets/2026-resume.pdf';
import { toggleAudioMute } from '../utils/arcadeAudio';

interface InteractiveTerminalProps {
  onToggleCRT: () => void;
}

interface CommandLog {
  id: number;
  command: string;
  output: React.ReactNode;
}

export const InteractiveTerminal: React.FC<InteractiveTerminalProps> = ({ onToggleCRT }) => {
  const [inputVal, setInputVal] = useState('');
  const [isExpanded, setIsExpanded] = useState(true);
  const [logs, setLogs] = useState<CommandLog[]>([
    {
      id: 1,
      command: 'help',
      output: (
        <div className="space-y-1 text-xs text-[#777777]">
          <div className="text-[#8AFF80]">Available CLI commands:</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[#E6E6E6] pt-1">
            <span>• <strong className="text-[#FFCC66]">about</strong></span>
            <span>• <strong className="text-[#FFCC66]">experience</strong></span>
            <span>• <strong className="text-[#FFCC66]">projects</strong></span>
            <span>• <strong className="text-[#FFCC66]">skills</strong></span>
            <span>• <strong className="text-[#FFCC66]">education</strong></span>
            <span>• <strong className="text-[#FFCC66]">certifications</strong></span>
            <span>• <strong className="text-[#FFCC66]">arcade</strong></span>
            <span>• <strong className="text-[#38BDF8]">datamaze</strong></span>
            <span>• <strong className="text-[#FFCC66]">brickbreaker</strong></span>
            <span>• <strong className="text-[#A78BFA]">stackprotocol</strong></span>
            <span>• <strong className="text-[#FFCC66]">contact</strong></span>
            <span>• <strong className="text-[#FFCC66]">messages</strong></span>
            <span>• <strong className="text-[#FFCC66]">resume</strong></span>
            <span>• <strong className="text-[#8AFF80]">portrait</strong></span>
            <span>• <strong className="text-[#8AFF80]">sound</strong></span>
            <span>• <strong className="text-[#8AFF80]">crt</strong></span>
            <span>• <strong className="text-[#8AFF80]">whoami</strong></span>
            <span>• <strong className="text-[#8AFF80]">clear</strong></span>
          </div>
          <div className="text-[10px] text-[#5FAF5F] pt-1">Type any command above and press Enter.</div>
        </div>
      ),
    },
  ]);

  const endRef = useRef<HTMLDivElement>(null);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -80;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const executeCommand = (cmd: string) => {
    const trimmed = cmd.trim().toLowerCase();
    let output: React.ReactNode = null;

    switch (trimmed) {
      case 'help':
        output = (
          <div className="space-y-1 text-xs text-[#777777]">
            <div className="text-[#8AFF80]">Available CLI commands:</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[#E6E6E6] pt-1">
              <span>• <strong className="text-[#FFCC66]">about</strong></span>
              <span>• <strong className="text-[#FFCC66]">experience</strong></span>
              <span>• <strong className="text-[#FFCC66]">projects</strong></span>
              <span>• <strong className="text-[#FFCC66]">skills</strong></span>
              <span>• <strong className="text-[#FFCC66]">education</strong></span>
              <span>• <strong className="text-[#FFCC66]">certifications</strong></span>
              <span>• <strong className="text-[#FFCC66]">arcade</strong></span>
              <span>• <strong className="text-[#38BDF8]">datamaze</strong></span>
              <span>• <strong className="text-[#FFCC66]">brickbreaker</strong></span>
              <span>• <strong className="text-[#A78BFA]">stackprotocol</strong></span>
              <span>• <strong className="text-[#FFCC66]">contact</strong></span>
              <span>• <strong className="text-[#FFCC66]">messages</strong></span>
              <span>• <strong className="text-[#FFCC66]">resume</strong></span>
              <span>• <strong className="text-[#8AFF80]">portrait</strong></span>
              <span>• <strong className="text-[#8AFF80]">sound</strong></span>
              <span>• <strong className="text-[#8AFF80]">crt</strong></span>
              <span>• <strong className="text-[#8AFF80]">whoami</strong></span>
              <span>• <strong className="text-[#8AFF80]">clear</strong></span>
            </div>
          </div>
        );
        break;
      case 'about':
        scrollToSection('about');
        output = <span className="text-[#8AFF80]">Scrolling to About section...</span>;
        break;
      case 'experience':
        scrollToSection('experience');
        output = <span className="text-[#8AFF80]">Scrolling to Work Experience log...</span>;
        break;
      case 'projects':
        scrollToSection('projects');
        output = <span className="text-[#8AFF80]">Navigating to Repositories & Projects...</span>;
        break;
      case 'skills':
        scrollToSection('skills');
        output = <span className="text-[#8AFF80]">Displaying Skills Tree...</span>;
        break;
      case 'education':
        scrollToSection('education');
        output = <span className="text-[#8AFF80]">Opening Academic Credentials...</span>;
        break;
      case 'certifications':
        scrollToSection('certifications');
        output = <span className="text-[#8AFF80]">Listing Verified Certifications...</span>;
        break;
      case 'arcade':
      case 'play':
      case 'minigame':
      case 'game':
        window.dispatchEvent(new CustomEvent('arcade-tab-cmd', { detail: { game: 'defense' } }));
        scrollToSection('arcade');
        output = <span className="text-[#8AFF80]">Launching System Defense Mini-Game...</span>;
        break;
      case 'datamaze':
      case 'maze':
      case 'data-maze':
        window.dispatchEvent(new CustomEvent('arcade-tab-cmd', { detail: { game: 'datamaze' } }));
        scrollToSection('arcade');
        output = <span className="text-[#38BDF8]">Launching Data Maze Mini-Game...</span>;
        break;
      case 'brickbreaker':
      case 'breakout':
      case 'brick':
        window.dispatchEvent(new CustomEvent('arcade-tab-cmd', { detail: { game: 'brickbreaker' } }));
        scrollToSection('arcade');
        output = <span className="text-[#FFCC66]">Launching Brick Breaker Mini-Game...</span>;
        break;
      case 'stackprotocol':
      case 'tetris':
      case 'stack':
        window.dispatchEvent(new CustomEvent('arcade-tab-cmd', { detail: { game: 'stackprotocol' } }));
        scrollToSection('arcade');
        output = <span className="text-[#A78BFA]">Launching Stack Protocol Mini-Game...</span>;
        break;
      case 'contact':
        scrollToSection('contact');
        output = <span className="text-[#8AFF80]">Opening Contact Shell...</span>;
        break;
      case 'messages':
      case 'sent-messages': {
        try {
          const stored = JSON.parse(localStorage.getItem('portfolio_sent_messages') || '[]');
          if (stored.length === 0) {
            output = (
              <div className="space-y-1 text-xs font-mono">
                <div className="text-[#FFCC66]">[CONTACT_LOGS] No messages sent yet in this session store.</div>
                <div className="text-[#777777]">Submit a message using <strong className="text-[#8AFF80]">./contact.sh</strong> or <strong className="text-[#8AFF80]">$ send_message</strong> above.</div>
              </div>
            );
          } else {
            output = (
              <div className="space-y-2 text-xs font-mono">
                <div className="text-[#8AFF80] font-bold">[SENT_MESSAGES_LOG] ({stored.length} messages found in localStorage):</div>
                {stored.map((msg: { id: number; name: string; email: string; message: string; timestamp: string }, idx: number) => (
                  <div key={msg.id || idx} className="bg-[#080808] p-2 rounded border border-[#2A2A2A] space-y-1">
                    <div className="flex items-center justify-between text-[#FFCC66]">
                      <span>#{idx + 1} FROM: {msg.name} ({msg.email})</span>
                      <span className="text-[10px] text-[#777777]">{msg.timestamp}</span>
                    </div>
                    <div className="text-[#E6E6E6] whitespace-pre-wrap pl-2 border-l border-[#5FAF5F]/40">{msg.message}</div>
                  </div>
                ))}
              </div>
            );
          }
        } catch {
          output = <span className="text-[#FF6B6B]">Error retrieving message logs from localStorage.</span>;
        }
        break;
      }
      case 'resume': {
        const link = document.createElement('a');
        link.href = resumePdf;
        link.download = 'Yash_Navin_Mishra_Resume.pdf';
        link.setAttribute('aria-label', 'Download Yash Navin Mishra resume as PDF');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        output = (
          <div className="space-y-1 text-xs font-mono">
            <div className="text-[#8AFF80]">Opening resume...</div>
            <div className="text-[#E6E6E6]">YASH_NAVIN_MISHRA_RESUME.pdf</div>
            <a
              href={resumePdf}
              download="Yash_Navin_Mishra_Resume.pdf"
              aria-label="Download Yash Navin Mishra resume as PDF"
              className="inline-block text-[#FFCC66] underline font-bold hover:text-[#8AFF80]"
            >
              [DOWNLOAD]
            </a>
          </div>
        );
        break;
      }
      case 'portrait':
        output = (
          <div className="space-y-1 text-xs text-[#E6E6E6]">
            <div className="text-[#8AFF80]">Dynamic ASCII Portrait Renderer</div>
            <div className="text-[#777777]">Usage: portrait [options]</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[#FFCC66] pt-1">
              <span>• portrait --mode green|mono|amber</span>
              <span>• portrait --density low|medium|high</span>
              <span>• portrait --ascii</span>
              <span>• portrait --particles</span>
              <span>• portrait --reset</span>
            </div>
          </div>
        );
        break;
      case 'sound':
      case 'mute':
      case 'audio': {
        const isNowMuted = toggleAudioMute();
        output = (
          <span className={isNowMuted ? "text-[#FF6B6B]" : "text-[#8AFF80]"}>
            Arcade Sound FX: <strong>{isNowMuted ? 'MUTED (OFF)' : 'ENABLED (ON)'}</strong>
          </span>
        );
        break;
      }
      case 'crt':
        onToggleCRT();
        output = <span className="text-[#FFCC66]">CRT screen effect toggled.</span>;
        break;
      case 'whoami':
        output = (
          <div className="text-xs text-[#E6E6E6]">
            <span className="text-[#8AFF80] font-bold">Yash Navin Mishra</span> — Artificial Intelligence Engineer | Data • ML • GenAI • Geospatial AI
          </div>
        );
        break;
      case 'clear':
        setLogs([]);
        return;
      case '':
        return;
      default: {
        if (trimmed.startsWith('portrait ')) {
          const args = trimmed.split(/\s+/).slice(1);
          let handled = false;
          for (let i = 0; i < args.length; i++) {
            const arg = args[i];
            if (arg === '--mode' && args[i + 1]) {
              const val = args[i + 1];
              window.dispatchEvent(new CustomEvent('ascii-portrait-cmd', { detail: { action: 'mode', value: val } }));
              output = <span className="text-[#8AFF80]">Switching portrait color mode to [{val.toUpperCase()}]...</span>;
              handled = true;
              break;
            } else if (arg === '--density' && args[i + 1]) {
              const val = args[i + 1];
              window.dispatchEvent(new CustomEvent('ascii-portrait-cmd', { detail: { action: 'density', value: val } }));
              output = <span className="text-[#8AFF80]">Updating particle density to [{val.toUpperCase()}]...</span>;
              handled = true;
              break;
            } else if (arg === '--ascii') {
              window.dispatchEvent(new CustomEvent('ascii-portrait-cmd', { detail: { action: 'ascii' } }));
              output = (
                <div className="space-y-1 text-xs">
                  <div className="text-[#8AFF80]">Switching renderer...</div>
                  <div className="text-[#FFCC66] font-bold">[ASCII_MODE]</div>
                </div>
              );
              handled = true;
              break;
            } else if (arg === '--particles' || arg === '--particle') {
              window.dispatchEvent(new CustomEvent('ascii-portrait-cmd', { detail: { action: 'particles' } }));
              output = (
                <div className="space-y-1 text-xs">
                  <div className="text-[#8AFF80]">Switching renderer...</div>
                  <div className="text-[#8AFF80] font-bold">[PARTICLE_MODE]</div>
                </div>
              );
              handled = true;
              break;
            } else if (arg === '--reset') {
              window.dispatchEvent(new CustomEvent('ascii-portrait-cmd', { detail: { action: 'reset' } }));
              output = (
                <div className="space-y-1 text-xs">
                  <div className="text-[#8AFF80]">Reconstructing portrait...</div>
                  <div className="text-[#8AFF80] font-bold">[READY]</div>
                </div>
              );
              handled = true;
              break;
            }
          }
          if (!handled) {
            output = <span className="text-[#FF6B6B]">Invalid portrait option. Type <strong className="underline">portrait</strong> for command options.</span>;
          }
        } else {
          output = (
            <span className="text-[#FF6B6B]">
              command not found: {trimmed}. Type <strong className="underline">help</strong> for command list.
            </span>
          );
        }
        break;
      }
    }

    setLogs((prev) => [...prev, { id: Date.now(), command: cmd, output }]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal) return;
    executeCommand(inputVal);
    setInputVal('');
  };

  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="sticky bottom-0 z-40 bg-[#0D0D0D] border-t border-[#2A2A2A] shadow-2xl font-mono">
      {/* CLI Header bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#080808] border-b border-[#2A2A2A] text-xs select-none">
        <div className="flex items-center gap-2 text-[#8AFF80]">
          <TerminalIcon size={14} />
          <span className="font-bold">INTERACTIVE TERMINAL CLI</span>
          <span className="text-[10px] text-[#777777] font-normal">[type commands below]</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setLogs([])}
            className="text-[#777777] hover:text-[#FF6B6B] p-1 transition-colors cursor-pointer"
            title="Clear output logs"
          >
            <Trash2 size={13} />
          </button>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-[#777777] hover:text-[#E6E6E6] p-1 transition-colors cursor-pointer"
          >
            {isExpanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          </button>
        </div>
      </div>

      {/* CLI Console Output & Input Area */}
      {isExpanded && (
        <div className="p-4 space-y-3 max-h-48 overflow-y-auto font-mono text-xs bg-[#0D0D0D]">
          {logs.map((log) => (
            <div key={log.id} className="space-y-1">
              <div className="flex items-center gap-2 text-[#777777]">
                <span className="text-[#8AFF80]">yash@portfolio:~$</span>
                <span className="text-[#E6E6E6] font-semibold">{log.command}</span>
              </div>
              <div className="pl-4 border-l border-[#2A2A2A] py-0.5">{log.output}</div>
            </div>
          ))}

          {/* Active Input Line */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-1">
            <span className="text-[#8AFF80] shrink-0">yash@portfolio:~$</span>
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="type 'help', 'projects', 'skills'..."
              className="flex-1 bg-transparent text-[#E6E6E6] outline-none font-mono text-xs caret-[#8AFF80]"
            />
            <button type="submit" className="text-[#777777] hover:text-[#8AFF80] cursor-pointer">
              <CornerDownLeft size={13} />
            </button>
          </form>

          <div ref={endRef} />
        </div>
      )}
    </div>
  );
};
