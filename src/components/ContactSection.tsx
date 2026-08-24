import React, { useState } from 'react';
import { resumeData } from '../data/resume';
import { Mail, Phone, MapPin, Send, CheckCircle2, Loader2, AlertTriangle } from 'lucide-react';

export const ContactSection: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'transmitting' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');

  const handleInputChange = (field: 'name' | 'email' | 'message', value: string) => {
    if (status === 'error') {
      setStatus('idle');
      setStatusMessage('');
    }
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim();
    const message = formData.message.trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !message) {
      setStatus('error');
      setStatusMessage('All fields are required.');
      return;
    }

    if (!emailRegex.test(email)) {
      setStatus('error');
      setStatusMessage('Please enter a valid email address.');
      return;
    }

    setStatus('transmitting');
    setStatusMessage('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          message,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || 'TRANSMISSION FAILED');
      }

      setStatus('success');
      setStatusMessage('✓ MESSAGE TRANSMITTED SUCCESSFULLY');

      const newMessage = {
        id: Date.now(),
        name,
        email,
        message,
        timestamp: new Date().toLocaleString(),
      };
      try {
        const existing = JSON.parse(localStorage.getItem('portfolio_sent_messages') || '[]');
        existing.push(newMessage);
        localStorage.setItem('portfolio_sent_messages', JSON.stringify(existing));
        window.dispatchEvent(new CustomEvent('portfolio-message-sent', { detail: newMessage }));
      } catch (err) {
        console.error('Error saving sent message:', err);
      }

      setFormData({ name: '', email: '', message: '' });
    } catch (err) {
      console.error('Contact transmission failed:', err);
      setStatus('error');
      setStatusMessage(err instanceof Error && err.message ? err.message : 'TRANSMISSION FAILED');
    }
  };

  return (
    <section id="contact" className="py-12 px-4 sm:px-8 border-b border-[#2A2A2A]">
      <div className="max-w-4xl mx-auto space-y-6 font-mono">
        {/* Section Header */}
        <div className="flex items-center gap-2 text-sm text-[#777777] border-b border-[#2A2A2A] pb-3">
          <span className="text-[#8AFF80]">yash@portfolio:~$</span>
          <span className="text-[#E6E6E6] font-semibold">./contact.sh</span>
        </div>

        {/* Section Title */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl sm:text-3xl font-bold font-editorial text-[#E6E6E6] flex items-center gap-2">
            <Mail size={22} className="text-[#8AFF80]" />
            <span>Get In Touch</span>
          </h2>
          <span className="text-xs text-[#8AFF80] border border-[#8AFF80]/30 bg-[#8AFF80]/10 px-2.5 py-0.5 rounded">
            CHANNEL: SECURE_PORT
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Direct Contact Info */}
          <div className="lg:col-span-5 bg-[#0D0D0D] border border-[#2A2A2A] rounded-md p-5 sm:p-6 space-y-5">
            <div className="text-xs text-[#777777] border-b border-[#2A2A2A] pb-2 font-semibold">
              DIRECT_TRANSMISSION_INFO
            </div>

            <div className="space-y-4 text-xs sm:text-sm">
              <a
                href={`mailto:${resumeData.personal.email}`}
                className="flex items-center gap-3 text-[#E6E6E6] hover:text-[#8AFF80] transition-colors p-2.5 rounded bg-[#080808] border border-[#2A2A2A] hover:border-[#5FAF5F]"
              >
                <Mail size={16} className="text-[#8AFF80] shrink-0" />
                <span className="truncate">{resumeData.personal.email}</span>
              </a>

              <a
                href={`tel:${resumeData.personal.phone}`}
                className="flex items-center gap-3 text-[#E6E6E6] hover:text-[#8AFF80] transition-colors p-2.5 rounded bg-[#080808] border border-[#2A2A2A] hover:border-[#5FAF5F]"
              >
                <Phone size={16} className="text-[#FFCC66] shrink-0" />
                <span>{resumeData.personal.phone}</span>
              </a>

              <div className="flex items-center gap-3 text-[#E6E6E6] p-2.5 rounded bg-[#080808] border border-[#2A2A2A]">
                <MapPin size={16} className="text-[#5FAF5F] shrink-0" />
                <span>{resumeData.personal.location}</span>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <a
                  href={resumeData.personal.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between text-xs text-[#E6E6E6] hover:text-[#8AFF80] p-2.5 rounded bg-[#080808] border border-[#2A2A2A] hover:border-[#5FAF5F] transition-all"
                >
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4 fill-[#8AFF80]" viewBox="0 0 24 24"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>
                    <span>linkedin.com/in/yashnmishra</span>
                  </span>
                  <span className="text-[10px] text-[#777777]">[LINK]</span>
                </a>

                <a
                  href={resumeData.personal.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between text-xs text-[#E6E6E6] hover:text-[#8AFF80] p-2.5 rounded bg-[#080808] border border-[#2A2A2A] hover:border-[#5FAF5F] transition-all"
                >
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4 fill-[#FFCC66]" viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>
                    <span>github.com/yashnmishra</span>
                  </span>
                  <span className="text-[10px] text-[#777777]">[LINK]</span>
                </a>
              </div>
            </div>
          </div>


          {/* Right Column: Terminal Contact Form */}
          <div className="lg:col-span-7 bg-[#0D0D0D] border border-[#2A2A2A] rounded-md p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-2 text-xs">
              <span className="text-[#8AFF80] font-semibold">$ send_message</span>
              <span className="text-[#777777]">INTERACTIVE_SHELL</span>
            </div>

            {status === 'success' ? (
              <div className="bg-[#080808] border border-[#5FAF5F] rounded p-6 text-center space-y-3 font-mono">
                <CheckCircle2 size={32} className="text-[#8AFF80] mx-auto animate-bounce" />
                <div className="text-sm font-bold text-[#8AFF80]">$ send_message</div>
                <div className="text-xs text-[#777777]">Connecting...</div>
                <div className="text-sm text-[#E6E6E6] font-semibold text-glow-green">
                  ✓ MESSAGE TRANSMITTED SUCCESSFULLY
                </div>
                <button
                  onClick={() => {
                    setStatus('idle');
                    setStatusMessage('');
                    setFormData({ name: '', email: '', message: '' });
                  }}
                  className="mt-4 text-xs text-[#FFCC66] border border-[#FFCC66]/40 hover:border-[#FFCC66] px-3 py-1.5 rounded cursor-pointer transition-colors"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
                {status === 'error' && (
                  <div className="bg-[#1A0A0A] border border-[#FF5555]/50 text-[#FF5555] rounded p-3 text-xs font-mono flex items-center gap-2">
                    <AlertTriangle size={16} className="shrink-0" />
                    <span>✕ TRANSMISSION FAILED{statusMessage ? `: ${statusMessage}` : ''}</span>
                  </div>
                )}

                <div>
                  <label className="block text-[#FFCC66] mb-1 font-semibold">NAME:</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="w-full bg-[#080808] border border-[#2A2A2A] focus:border-[#8AFF80] rounded px-3 py-2 text-[#E6E6E6] outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[#FFCC66] mb-1 font-semibold">EMAIL:</label>
                  <input
                    type="email"
                    required
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full bg-[#080808] border border-[#2A2A2A] focus:border-[#8AFF80] rounded px-3 py-2 text-[#E6E6E6] outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[#FFCC66] mb-1 font-semibold">MESSAGE:</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Type your message here..."
                    value={formData.message}
                    onChange={(e) => handleInputChange('message', e.target.value)}
                    className="w-full bg-[#080808] border border-[#2A2A2A] focus:border-[#8AFF80] rounded px-3 py-2 text-[#E6E6E6] outline-none transition-colors resize-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={status === 'transmitting'}
                  className="w-full py-2.5 rounded bg-[#8AFF80]/10 hover:bg-[#8AFF80]/20 border border-[#5FAF5F] text-[#8AFF80] font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_0_12px_rgba(138,255,128,0.1)] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {status === 'transmitting' ? (
                    <>
                      <Loader2 size={14} className="animate-spin text-[#8AFF80]" />
                      <span>[ TRANSMITTING... ]</span>
                    </>
                  ) : status === 'error' ? (
                    <>
                      <Send size={14} />
                      <span>✕ TRANSMISSION FAILED</span>
                    </>
                  ) : (
                    <>
                      <Send size={14} />
                      <span>[ SEND MESSAGE ]</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
