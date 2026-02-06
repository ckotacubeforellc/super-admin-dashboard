/**
 * PURPOSE: Resource Planning & Field Service Oversight (Human Asset Grid).
 * RESPONSIBILITY: Manages technician deployment, workload balancing, and real-time field status.
 * 
 * INTERACTION MODEL:
 * - Asset Grid: Lighter row-based tiles with status-reactive hover glows.
 * - Selection Logic: Switching assets triggers a 400ms "Syncing" state to simulate data retrieval.
 * - Operational Pulse: Right panel displays current mission summary or unassigned status.
 * - Inline Command: "Transmit" uses local state for a live session thread with simulated system acknowledgments.
 * - Contextual Actions: Reassign button replaced with logic-aware commands (Release / Standby / Wake).
 * 
 * NO GLOBAL TOASTS: All feedback is handled inline via status text or session threads.
 */
import React, { useState, useEffect, useMemo } from 'react';
import { MOCK_TECHNICIANS } from '../mockData';
import { Icons, COLORS } from '../constants';
import { Technician } from '../types';

// Enhanced Mock History for simulation
const MOCK_TECH_HISTORY: Record<string, { mission: string; date: string }[]> = {
  'TECH-001': [
    { mission: 'Node Zeta-4 Thermal Sync', date: '2h ago' },
    { mission: 'Grid Phase Alignment', date: 'Yesterday' }
  ],
  'TECH-002': [
    { mission: 'Battery Rack Containment', date: '4h ago' },
    { mission: 'Inverter Firmware Seal', date: '3 days ago' }
  ],
  // Fallback for others...
};

const TechSkeleton = () => (
  <div className="p-6 rounded-2xl bg-slate-900/20 border border-slate-800/50 flex flex-col gap-4 animate-pulse">
    <div className="flex justify-between">
      <div className="w-12 h-12 bg-slate-800 rounded-xl" />
      <div className="w-16 h-5 bg-slate-800 rounded" />
    </div>
    <div className="w-3/4 h-4 bg-slate-800 rounded" />
    <div className="w-1/2 h-3 bg-slate-800/50 rounded" />
    <div className="flex gap-2">
      <div className="w-12 h-4 bg-slate-800 rounded" />
      <div className="w-12 h-4 bg-slate-800 rounded" />
    </div>
  </div>
);

const RightPanelSkeleton = () => (
  <div className="flex flex-col h-full animate-pulse">
    <div className="w-24 h-24 bg-slate-800 rounded-3xl mx-auto mb-4" />
    <div className="w-1/2 h-6 bg-slate-800 mx-auto mb-2 rounded" />
    <div className="w-1/3 h-3 bg-slate-800/50 mx-auto mb-8 rounded" />
    <div className="space-y-6">
      <div className="h-2 bg-slate-800 rounded w-full" />
      <div className="h-24 bg-slate-800 rounded-2xl w-full" />
      <div className="h-32 bg-slate-800 rounded-2xl w-full" />
    </div>
  </div>
);

const TechnicianOversight: React.FC = () => {
  const [selectedTechId, setSelectedTechId] = useState(MOCK_TECHNICIANS[0].id);
  const [activeTab, setActiveTab] = useState('all');
  const [isSyncing, setIsSyncing] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  const [sessionThread, setSessionThread] = useState<{from: 'sys' | 'tech' | 'admin', text: string}[]>([]);
  const [inlineStatus, setInlineStatus] = useState<string | null>(null);

  const selectedTech = useMemo(() => 
    MOCK_TECHNICIANS.find(t => t.id === selectedTechId) || MOCK_TECHNICIANS[0]
  , [selectedTechId]);

  // Simulated Sync on selection change
  useEffect(() => {
    setIsSyncing(true);
    const timer = setTimeout(() => setIsSyncing(false), 450);
    // Reset thread on tech change
    setSessionThread([
      { from: 'sys', text: `SECURE LINK ESTABLISHED: ${selectedTech.name.toUpperCase()}` }
    ]);
    return () => clearTimeout(timer);
  }, [selectedTechId]);

  const filteredTechs = MOCK_TECHNICIANS.filter(t => {
    if (activeTab === 'critical') return t.activeTickets > 0;
    if (activeTab === 'top') return t.rating >= 4.8;
    return true;
  });

  const handleTransmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;

    const newMsg = messageInput;
    setSessionThread(prev => [...prev, { from: 'admin', text: newMsg }]);
    setMessageInput('');

    // Simulate Tech Response
    setTimeout(() => {
      const responses = [
        "Acknowledged. Monitoring parameters now.",
        "Understood. Proceeding to target coordinates.",
        "Signal received. Awaiting protocol seal.",
        "Confirmed. Inverter sync complete."
      ];
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      setSessionThread(prev => [...prev, { from: 'tech', text: randomResponse }]);
    }, 1200);
  };

  const handleContextAction = () => {
    let msg = "";
    if (selectedTech.status === 'ON_JOB') msg = "RELEASE COMMAND SENT";
    else if (selectedTech.status === 'AVAILABLE') msg = "STANDBY PROTOCOL ACTIVE";
    else msg = "WAKE SIGNAL TRANSMITTED";

    setInlineStatus(msg);
    setTimeout(() => setInlineStatus(null), 3000);
  };

  return (
    <div className="h-full flex flex-col gap-6 lg:gap-8 animate-in fade-in duration-700">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div>
          <h3 className="text-2xl lg:text-3xl font-extrabold tracking-tighter text-white uppercase">Resource Orchestration</h3>
          <p className="text-slate-500 font-mono text-[10px] uppercase tracking-widest mt-1">156 ACTIVE UNITS // 88% CAPACITY REACHED</p>
        </div>
        <div className="flex gap-3">
           <button className="px-5 py-3 bg-slate-900 border border-slate-800 rounded-xl text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-white transition-all">
             Global Status Update
           </button>
           <button className="px-5 py-3 bg-orange-600 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-orange-500 transition-all shadow-lg shadow-orange-500/20">
             Deploy Force Multiplier
           </button>
        </div>
      </div>

      <div className="flex flex-1 gap-8 min-h-0 relative">
        {/* Assets Grid */}
        <div className="flex-1 flex flex-col min-h-0 min-w-0">
          <div className="flex gap-6 mb-6 px-2 border-b border-slate-800/50">
            {['all', 'critical', 'top'].map(tab => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`text-[10px] font-bold uppercase tracking-[0.2em] pb-3 border-b-2 transition-all ${activeTab === tab ? 'text-orange-500 border-orange-500' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
              >
                {tab === 'all' ? 'All Assets' : tab === 'critical' ? 'Active Missions' : 'L3 Elite'}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 pb-12">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
              {filteredTechs.map((tech) => (
                <div 
                  key={tech.id} 
                  onClick={() => setSelectedTechId(tech.id)}
                  className={`
                    p-6 rounded-2xl border transition-all duration-300 cursor-pointer group relative overflow-hidden
                    ${selectedTechId === tech.id 
                      ? 'bg-orange-500/5 border-orange-500/50 shadow-[0_8px_32px_rgba(249,115,22,0.06)] ring-1 ring-orange-500/20' 
                      : 'bg-slate-900/30 border-slate-800/50 hover:bg-slate-800/40 hover:border-slate-700 hover:-translate-y-0.5'}
                  `}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 rounded-xl bg-slate-800/50 border border-slate-700/50 flex items-center justify-center overflow-hidden shadow-inner group-hover:border-orange-500/40 transition-all">
                      <img src={`https://picsum.photos/seed/${tech.id}/48`} alt="" className="transition-transform duration-500 group-hover:scale-110" />
                    </div>
                    <div className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${
                      tech.status === 'AVAILABLE' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 
                      tech.status === 'ON_JOB' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' : 
                      'bg-slate-800 text-slate-500 border-slate-700'
                    }`}>
                      {tech.status.replace('_', ' ')}
                    </div>
                  </div>
                  
                  <h4 className="font-bold text-slate-100 group-hover:text-orange-500 transition-colors uppercase tracking-tight truncate">{tech.name}</h4>
                  <p className="text-[9px] text-slate-600 font-mono mb-4 uppercase tracking-tighter truncate">{tech.region} // {tech.id}</p>
                  
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {tech.skills.slice(0, 2).map(s => (
                      <span key={s} className="text-[8px] px-2 py-0.5 rounded bg-slate-950/50 text-slate-500 uppercase font-bold border border-slate-800/50">{s}</span>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-slate-800/50 flex justify-between items-center">
                    <div className="text-center flex-1 border-r border-slate-800/50">
                      <p className="text-[8px] text-slate-600 uppercase font-bold">Trust</p>
                      <p className="text-xs font-bold text-orange-500 tabular-nums">{tech.complianceScore}%</p>
                    </div>
                    <div className="text-center flex-1">
                      <p className="text-[8px] text-slate-600 uppercase font-bold">Missions</p>
                      <p className="text-xs font-bold text-slate-300 tabular-nums">{tech.activeTickets}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Detail Panel: Operational Console */}
        <div className="hidden lg:flex w-[380px] xl:w-[420px] glass-panel rounded-3xl border border-slate-800 p-8 flex-col bg-slate-950/40 sticky top-0 shadow-2xl overflow-hidden">
          {isSyncing ? (
            <RightPanelSkeleton />
          ) : (
            <>
              <div className="text-center mb-8 shrink-0">
                <div className="w-24 h-24 rounded-3xl bg-slate-800 mx-auto mb-4 overflow-hidden shadow-2xl border-2 border-slate-700 p-1 group">
                   <img src={`https://picsum.photos/seed/${selectedTech.id}/96`} alt="" className="rounded-2xl transition-transform duration-700 group-hover:scale-110" />
                </div>
                <h4 className="text-2xl font-black tracking-tighter text-white uppercase italic leading-none">{selectedTech.name}</h4>
                <p className="text-[10px] text-orange-500 font-bold uppercase tracking-[0.3em] mt-2 italic">Level 3 Field Asset</p>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-8 pb-4">
                {/* Current Pulse */}
                <div className="space-y-4">
                  <h6 className="text-[10px] text-slate-500 uppercase font-bold border-b border-slate-800 pb-2 tracking-[0.2em] flex justify-between">
                    Operational Pulse
                    {selectedTech.status === 'ON_JOB' && <span className="text-orange-500 animate-pulse">● LIVE</span>}
                  </h6>
                  
                  {selectedTech.status === 'ON_JOB' ? (
                    <div className="p-5 rounded-2xl bg-orange-500/5 border border-orange-500/20 shadow-inner group">
                      <div className="flex justify-between items-start mb-3">
                        <p className="text-xs font-bold text-slate-100 uppercase tracking-tighter">Current Assignment: T-1001</p>
                        <span className="text-[9px] font-mono text-orange-500 font-bold">0xFD9</span>
                      </div>
                      <p className="text-[10px] text-slate-400 italic leading-relaxed uppercase tracking-tighter mb-4">"Isolating ground fault at Astra Dynamics. Phase 2 of alignment protocol in progress."</p>
                      <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-orange-500 animate-pulse-slow" style={{ width: '65%' }}></div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 border-dashed text-center">
                      <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest italic">Currently Unassigned</p>
                      <p className="text-[9px] text-slate-700 font-mono mt-1">Standby: Region {selectedTech.region}</p>
                    </div>
                  )}
                </div>

                {/* Operational History */}
                <div className="space-y-4">
                  <h6 className="text-[10px] text-slate-500 uppercase font-bold border-b border-slate-800 pb-2 tracking-[0.2em]">Deployment Trace</h6>
                  <div className="space-y-3">
                    {(MOCK_TECH_HISTORY[selectedTech.id] || [
                      { mission: 'Panel Cleaning Cycle', date: '3h ago' },
                      { mission: 'Node Diagnostics', date: 'Yesterday' }
                    ]).map((hist, i) => (
                      <div key={i} className="flex justify-between items-center p-3 rounded-xl bg-slate-900/40 border border-slate-800 hover:border-slate-700 transition-colors">
                        <p className="text-[10px] text-slate-300 font-bold uppercase tracking-tighter">{hist.mission}</p>
                        <span className="text-[8px] text-slate-600 font-mono uppercase">{hist.date}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Live Session (Transmit) */}
                <div className="space-y-4">
                  <h6 className="text-[10px] text-slate-500 uppercase font-bold border-b border-slate-800 pb-2 tracking-[0.2em]">Secure Session Link</h6>
                  <div className="h-44 bg-slate-900/60 border border-slate-800 rounded-2xl p-4 overflow-y-auto flex flex-col gap-3 font-mono text-[9px] custom-scrollbar shadow-inner">
                    {sessionThread.map((msg, i) => (
                      <div 
                        key={i} 
                        className={`max-w-[85%] p-2 rounded-lg border animate-in slide-in-from-bottom-2 ${
                          msg.from === 'admin' ? 'bg-orange-600/10 border-orange-500/20 self-end text-orange-200' :
                          msg.from === 'tech' ? 'bg-slate-800 border-slate-700 self-start text-slate-300' :
                          'bg-slate-950 border-slate-900 self-center text-slate-600 text-[8px] tracking-[0.2em] italic text-center w-full'
                        }`}
                      >
                        {msg.from === 'admin' && <span className="block text-[7px] mb-1 font-bold text-orange-500">AUTHORITY</span>}
                        {msg.from === 'tech' && <span className="block text-[7px] mb-1 font-bold text-slate-500">{selectedTech.name.toUpperCase()}</span>}
                        {msg.text.toUpperCase()}
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleTransmit} className="flex gap-2">
                    <input 
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-3 text-[10px] outline-none focus:ring-1 ring-orange-500 font-mono text-slate-300 placeholder:text-slate-700 uppercase" 
                      placeholder="ENTER COMMAND..." 
                    />
                    <button type="submit" className="px-4 bg-orange-600 rounded-xl text-white shadow-lg shadow-orange-500/20 hover:bg-orange-500 transition-all active:scale-95 font-bold">
                      &rarr;
                    </button>
                  </form>
                </div>
              </div>

              {/* Bottom Console Controls */}
              <div className="mt-auto pt-6 border-t border-slate-900 flex flex-col gap-3">
                {inlineStatus && (
                   <p className="text-[9px] font-mono text-green-500 text-center uppercase animate-pulse">{inlineStatus}</p>
                )}
                <div className="flex gap-4">
                  <button 
                    onClick={handleContextAction}
                    className="flex-1 py-4 bg-slate-900 border border-slate-800 rounded-2xl text-[9px] font-bold uppercase tracking-widest text-slate-400 hover:text-white hover:border-orange-500/30 transition-all shadow-xl"
                  >
                    {selectedTech.status === 'ON_JOB' ? 'Release Assignment' : 
                     selectedTech.status === 'AVAILABLE' ? 'Set to Standby' : 'Wake Signal'}
                  </button>
                  <button 
                    className="flex-1 py-4 bg-orange-600 text-white rounded-2xl text-[9px] font-bold uppercase tracking-widest hover:bg-orange-500 transition-all shadow-[0_0_20px_rgba(249,115,22,0.2)] active:scale-95"
                  >
                    Manual Override
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TechnicianOversight;