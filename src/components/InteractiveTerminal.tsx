import React, { useState, useRef, useEffect } from 'react';
import { Terminal as TerminalIcon, CornerDownLeft, Trash2, ChevronUp, ChevronDown } from 'lucide-react';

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
            <span>• <strong className="text-[#FFCC66]">contact</strong></span>
            <span>• <strong className="text-[#FFCC66]">resume</strong></span>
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
              <span>• <strong className="text-[#FFCC66]">contact</strong></span>
              <span>• <strong className="text-[#FFCC66]">resume</strong></span>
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
      case 'contact':
        scrollToSection('contact');
        output = <span className="text-[#8AFF80]">Opening Contact Shell...</span>;
        break;
      case 'resume':
        scrollToSection('resume');
        output = <span className="text-[#8AFF80]">Opening Resume Downloader...</span>;
        break;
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
      default:
        output = (
          <span className="text-[#FF6B6B]">
            command not found: {trimmed}. Type <strong className="underline">help</strong> for command list.
          </span>
        );
        break;
    }

    setLogs((prev) => [...prev, { id: Date.now(), command: cmd, output }]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal) return;
    executeCommand(inputVal);
    setInputVal('');
  };

  useEffect(() => {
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
