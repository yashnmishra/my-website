import { useState } from 'react';
import { BootAnimation } from './components/BootAnimation';
import { CRTOverlay } from './components/CRTOverlay';
import { TerminalWindow } from './components/TerminalWindow';
import { NeuralNetworkBackground } from './components/NeuralNetworkBackground/NeuralNetworkBackground';

export function App() {
  const [isBooting, setIsBooting] = useState(true);
  const [crtEnabled, setCrtEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('yash_crt_enabled');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const toggleCRT = () => {
    setCrtEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('yash_crt_enabled', JSON.stringify(next));
      return next;
    });
  };

  const handleBootComplete = () => {
    setIsBooting(false);
    window.scrollTo(0, 0);
  };

  return (
    <div className={`min-h-screen bg-[#080808] text-[#E6E6E6] font-mono selection:bg-[#8AFF80]/30 selection:text-[#8AFF80] relative ${crtEnabled ? 'crt-flicker' : ''}`}>
      {/* Live AI Neural Network Background Canvas */}
      <NeuralNetworkBackground />

      {/* CRT Scanlines & Vignette */}
      <CRTOverlay crtEnabled={crtEnabled} />

      {/* Initial Terminal Boot Animation */}
      {isBooting ? (
        <BootAnimation onComplete={handleBootComplete} />
      ) : (
        <div className="p-0 md:p-4 lg:p-6 min-h-screen flex justify-center items-start relative z-10">
          <TerminalWindow crtEnabled={crtEnabled} onToggleCRT={toggleCRT} />
        </div>
      )}
    </div>
  );
}

export default App;
