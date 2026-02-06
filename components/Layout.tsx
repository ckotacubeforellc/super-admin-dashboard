/**
 * PURPOSE: Root application Shell containing navigation and global header.
 * RESPONSIBILITY: Orchestrates high-level routing, sidebar state, and profile access.
 * FIXED: RESPONSIVENESS - Added screen-aware auto-collapse and overflow management.
 */
import React, { useState, useEffect } from 'react';
import * as RouterDom from 'react-router-dom';
const { NavLink, useNavigate } = RouterDom;
import { Icons } from '../constants';
import BackgroundSystem from './BackgroundSystem';

interface LayoutProps {
  children: React.ReactNode;
}

const SunCubeLogo = ({ isOpen }: { isOpen: boolean }) => (
  <svg 
    viewBox={isOpen ? "0 0 280 60" : "0 0 60 60"} 
    className="h-10 transition-all duration-200 ease-out will-change-[width,viewBox]"
    style={{ filter: 'drop-shadow(0 0 12px rgba(249, 115, 22, 0.3))' }}
  >
    <g transform="translate(2, 2)">
      <path d="M30 2L55 15V45L30 58L5 45V15L30 2Z" fill="#f97316" />
      <path d="M30 2L55 15L30 28L5 15Z" fill="rgba(255,255,255,0.25)" />
      <path d="M30 28V58L55 45V15Z" fill="rgba(0,0,0,0.15)" />
      <circle cx="21" cy="20" r="7" fill="white" />
      <g stroke="white" strokeWidth="2.5" strokeLinecap="round">
        {[0, 45, 90, 135, 180, 225, 270, 315].map(deg => {
          const rad = (deg * Math.PI) / 180;
          return (
            <line 
              key={deg}
              x1={21 + 10 * Math.cos(rad)}
              y1={20 + 10 * Math.sin(rad)}
              x2={21 + 14 * Math.cos(rad)}
              y2={20 + 14 * Math.sin(rad)}
            />
          );
        })}
      </g>
    </g>
    {isOpen && (
      <g transform="translate(70, 42)" className="font-bold select-none animate-in fade-in duration-300">
        <text x="0" y="0" fill="white" fontSize="30" style={{ fontFamily: "'Inter', sans-serif", fontWeight: 800, letterSpacing: '-0.04em' }}>SUNCUBE</text>
        <text x="162" y="0" fill="#f97316" fontSize="30" style={{ fontFamily: "'Inter', sans-serif", fontWeight: 800, letterSpacing: '-0.04em' }}>AI</text>
      </g>
    )}
  </svg>
);

const GlobalModal = ({ isOpen, onClose, title, children, theme = 'default' }: any) => {
  if (!isOpen) return null;
  const themeClasses: any = { stars: 'modal-cosmic-stars', galaxy: 'modal-cosmic-galaxy', nebula: 'modal-cosmic-nebula', blackhole: 'modal-cosmic-blackhole', default: '' };
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" onClick={onClose}></div>
      <div className="relative glass-panel rounded-3xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-300 border border-orange-500/30 shadow-2xl">
        <div className={`absolute inset-0 pointer-events-none opacity-40 ${themeClasses[theme]}`}></div>
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/80 relative z-10">
          <h3 className="text-[10px] font-bold text-orange-500 uppercase tracking-[0.3em] font-mono">{title}</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors text-2xl">&times;</button>
        </div>
        <div className="p-6 md:p-8 bg-[#020617]/80 relative z-10 max-h-[80vh] overflow-y-auto custom-scrollbar">{children}</div>
      </div>
    </div>
  );
};

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 1024);
  const [activeGlobalModal, setActiveGlobalModal] = useState<string | null>(null);
  const [cacheClearingState, setCacheClearingState] = useState<'idle' | 'clearing' | 'done'>('idle');
  const [cacheProgress, setCacheProgress] = useState(0);
  const navigate = useNavigate();

  // Responsive Sidebar Behavior
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024 && isSidebarOpen) setSidebarOpen(false);
      else if (window.innerWidth >= 1280 && !isSidebarOpen) setSidebarOpen(true);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isSidebarOpen]);

  useEffect(() => {
    if (cacheClearingState === 'clearing') {
      const interval = setInterval(() => {
        setCacheProgress(prev => {
          if (prev >= 100) { clearInterval(interval); setCacheClearingState('done'); return 100; }
          return prev + 5;
        });
      }, 50);
      return () => clearInterval(interval);
    }
  }, [cacheClearingState]);

  const handleClearCache = () => {
    setCacheClearingState('clearing');
    setCacheProgress(0);
  };

  const NavItem = ({ to, icon: Icon, label }: { to: string; icon: React.FC; label: string }) => (
    <NavLink
      to={to}
      className={({ isActive }) => `
        flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group
        ${isActive 
          ? 'bg-orange-500/10 text-orange-500 border-l-4 border-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.1)]' 
          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}
      `}
    >
      <div className="shrink-0"><Icon /></div>
      <span className={`font-medium text-sm tracking-wide transition-opacity duration-200 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 w-0 overflow-hidden'}`}>{label}</span>
    </NavLink>
  );

  return (
    <div className="flex h-screen bg-transparent text-slate-100 overflow-hidden selection:bg-orange-500 selection:text-white">
      <BackgroundSystem />

      {/* Responsive Sidebar */}
      <aside className={`
        ${isSidebarOpen ? 'w-64' : 'w-20'} 
        transition-all duration-200 ease-out border-r border-slate-800 flex flex-col glass-panel relative z-[400] will-change-[width]
      `}>
        <div className="p-6 flex items-center justify-between min-h-[80px] relative">
          <div className="flex flex-col gap-1 cursor-pointer overflow-hidden shrink-0 transition-all duration-200" onClick={() => navigate('/')}>
            <SunCubeLogo isOpen={isSidebarOpen} />
            {isSidebarOpen && <span className="text-[9px] text-slate-600 font-mono tracking-[0.2em] uppercase ml-1 opacity-50">Super Admin</span>}
          </div>
          <button 
            onClick={() => setSidebarOpen(!isSidebarOpen)}
            className={`
              p-2 rounded-lg text-slate-500 hover:text-orange-500 hover:bg-slate-800/50 transition-all duration-150
              ${!isSidebarOpen && 'absolute -right-4 top-1/2 -translate-y-1/2 bg-slate-900 border border-slate-700 rounded-full z-30 shadow-xl'}
            `}
          >
            <svg className={`w-4 h-4 transition-transform duration-200 ease-out ${!isSidebarOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1 mt-4 overflow-y-auto overflow-x-hidden custom-scrollbar">
          <NavItem to="/" icon={Icons.Dashboard} label="Global Overview" />
          <NavItem to="/tickets" icon={Icons.Tickets} label="Command Center" />
          <NavItem to="/technicians" icon={Icons.Technicians} label="Tech Oversight" />
          <NavItem to="/customers" icon={Icons.Customers} label="Customer Intel" />
          <NavItem to="/ai-alerts" icon={Icons.AI} label="Predictive Events" />
          <NavItem to="/audit" icon={Icons.Logs} label="System Logs" />
        </nav>

        <div className="p-4 border-t border-slate-800">
           <div className={`flex items-center gap-3 cursor-pointer hover:bg-slate-800/50 p-2 rounded-xl transition-all duration-200 ${!isSidebarOpen && 'justify-center'}`} onClick={() => navigate('/profile')}>
              <div className="w-10 h-10 rounded-full bg-slate-700 overflow-hidden ring-2 ring-transparent hover:ring-orange-500 transition-all duration-200 shrink-0">
                <img src="https://picsum.photos/seed/director/40" alt="Admin" />
              </div>
              {isSidebarOpen && (
                <div className="flex flex-col overflow-hidden animate-in fade-in duration-300">
                  <span className="text-sm font-semibold truncate">Director Prime</span>
                  <span className="text-xs text-slate-500 truncate uppercase tracking-tighter">System Authority</span>
                </div>
              )}
           </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-16 shrink-0 border-b border-slate-800 flex items-center justify-between px-4 lg:px-8 glass-panel z-10">
          <div className="flex items-center gap-4 min-w-0">
            <h2 className="hidden sm:block text-xs font-mono text-slate-400 tracking-tighter uppercase truncate">Infrastructure Node // Zeta-9</h2>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-[10px] font-bold shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
              <span className="text-slate-400 uppercase tracking-widest">Nominal</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3 lg:gap-6 shrink-0">
            <div className="relative group cursor-pointer" onClick={() => setActiveGlobalModal('status')}>
               <button className="p-2 text-slate-400 group-hover:text-orange-500 transition-colors duration-150">
                  <Icons.Alert />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-orange-500 rounded-full border-2 border-[#020617] group-hover:scale-125 transition-transform duration-150"></span>
               </button>
            </div>
            <button onClick={() => setActiveGlobalModal('override')} className="px-4 py-2 bg-orange-600 text-white rounded-md text-[10px] font-bold uppercase tracking-widest hover:bg-orange-500 transition-all duration-150 shadow-lg shadow-orange-500/10">
              <span className="hidden lg:inline">Override System</span>
              <span className="lg:hidden">Override</span>
            </button>
          </div>
        </header>

        <section className="flex-1 overflow-hidden p-4 lg:p-8 bg-transparent relative">
          <div className="h-full w-full overflow-y-auto overflow-x-hidden custom-scrollbar">
            {children}
          </div>
        </section>
      </main>

      <GlobalModal isOpen={activeGlobalModal === 'status'} onClose={() => {setActiveGlobalModal(null); setCacheClearingState('idle');}} title="Node Diagnostics Zeta-9" theme="nebula">
         <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               {[
                 { label: 'Core Uptime', val: '142:04:12', status: 'Optimal' },
                 { label: 'Bus Latency', val: '0.04ms', status: 'Optimal' },
                 { label: 'Cluster Load', val: '42.08%', status: 'Nominal' },
                 { label: 'AI Throughput', val: '2.4 TB/s', status: 'Optimal' },
               ].map((d, i) => (
                 <div key={i} className="p-4 lg:p-5 bg-slate-900 border border-slate-800 rounded-3xl relative group overflow-hidden">
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mb-1">{d.label}</p>
                    <p className="text-xl lg:text-2xl font-mono font-bold text-white mb-2 tracking-tighter">{d.val}</p>
                    <div className="flex items-center gap-1.5 pt-2 border-t border-slate-800/50">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                      <p className="text-[9px] text-green-500 font-mono uppercase tracking-tighter">{d.status}</p>
                    </div>
                 </div>
               ))}
            </div>
            <button onClick={handleClearCache} disabled={cacheClearingState !== 'idle'} className={`w-full py-4 bg-slate-900 border border-slate-800 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all ${cacheClearingState === 'done' ? 'text-green-500' : 'text-slate-400'}`}>
              {cacheClearingState === 'idle' && 'Flush Instruction Cache'}
              {cacheClearingState === 'clearing' && 'Executing Purge...'}
              {cacheClearingState === 'done' && '✓ Cache Purged'}
            </button>
         </div>
      </GlobalModal>

      <GlobalModal isOpen={activeGlobalModal === 'override'} onClose={() => setActiveGlobalModal(null)} title="Emergency Authorization" theme="galaxy">
         <div className="space-y-6">
            <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-4">
               <div className="w-10 h-10 bg-red-500 rounded-xl flex items-center justify-center text-white shrink-0"><Icons.Alert /></div>
               <p className="text-xs text-slate-400 leading-tight italic uppercase tracking-tighter">MANUAL OVERRIDE SUSPENDS AUTOMATED PREDICTIVE LOAD BALANCING.</p>
            </div>
            <button className="w-full py-4 bg-red-600 text-white font-bold rounded-xl text-[10px] uppercase tracking-[0.2em] hover:bg-red-500 transition-all">Sign & Authorize Halt</button>
         </div>
      </GlobalModal>
    </div>
  );
};

export default Layout;
