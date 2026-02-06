/**
 * PURPOSE: Customer & Asset Intelligence Deep Dive.
 * RESPONSIBILITY: Provides exhaustive history and real-time performance metrics for high-value client assets.
 * 
 * INTERACTION MODEL:
 * - Infographic Metrics: Subtle 'live' jitter simulates active telemetry streams.
 * - Contextualized Analytics: The third KPI card adapts its metric type based on asset metadata.
 * - Authority Action Loops: Modals for Tickets and Directives now feature simulated loading and success feedback.
 * - Motion Philosophy: Soft animations for transitions and loading states to maintain system confidence.
 * 
 * NO GLOBAL NOTIFICATIONS: Feedback is contained within the contextual interaction flow.
 */
import React, { useState, useEffect, useMemo } from 'react';
import { MOCK_CUSTOMERS, MOCK_TICKETS } from '../mockData';
import { COLORS, Icons } from '../constants';
import { Customer } from '../types';

const AuthorityTicketModal = ({ isOpen, onClose, customerName, onSuccess }: any) => {
  const [params, setParams] = useState('');
  const [status, setStatus] = useState<'idle' | 'authorizing' | 'success'>('idle');

  if (!isOpen) return null;

  const handleAuthorize = () => {
    if (!params.trim()) return;
    setStatus('authorizing');
    setTimeout(() => {
      setStatus('success');
      setTimeout(() => {
        onSuccess?.();
        onClose();
        setStatus('idle');
        setParams('');
      }, 1500);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" onClick={onClose}></div>
      <div className="relative glass-panel rounded-3xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-300 border border-orange-500/30 shadow-2xl">
        <div className="p-8 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <h3 className="text-xl font-bold text-orange-500 uppercase tracking-widest">Authority Protocol: {customerName}</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white text-2xl">&times;</button>
        </div>
        <div className="p-10 bg-[#020617] space-y-8">
           <div className="space-y-4">
              <div className="p-5 bg-slate-900/50 border border-slate-800 rounded-2xl">
                 <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Target Identity</p>
                 <p className="text-sm font-bold text-white uppercase">{customerName}</p>
              </div>
              <textarea 
                rows={4} 
                value={params}
                onChange={(e) => setParams(e.target.value)}
                disabled={status !== 'idle'}
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 text-xs text-slate-300 outline-none focus:ring-1 ring-orange-500 font-mono italic disabled:opacity-50" 
                placeholder="ENTER MISSION PARAMETERS AND PRIORITY LEVEL..."
              ></textarea>
           </div>

           <div className="space-y-4">
             {status === 'success' && (
               <p className="text-green-500 font-bold text-center text-[10px] uppercase tracking-widest animate-bounce">✓ Authority ticket raised // ID Generated</p>
             )}
             <button 
                onClick={handleAuthorize} 
                disabled={status !== 'idle' || !params.trim()}
                className={`w-full py-4 font-bold rounded-xl text-[10px] uppercase tracking-widest transition-all shadow-lg flex items-center justify-center gap-2
                  ${status === 'authorizing' ? 'bg-orange-900/40 text-orange-500 cursor-wait' : 
                    status === 'success' ? 'bg-green-600 text-white' : 
                    'bg-orange-600 text-white hover:bg-orange-500 shadow-orange-500/20 active:scale-95'}
                `}
             >
                {status === 'idle' && 'Authorize & Dispatch'}
                {status === 'authorizing' && <><span className="animate-spin w-3 h-3 border-2 border-white/30 border-t-white rounded-full"></span> Dispatching Protocol...</>}
                {status === 'success' && 'Directive Authorized'}
             </button>
           </div>
        </div>
      </div>
    </div>
  );
};

const CustomerIntelligence: React.FC = () => {
  const [selectedCustomer, setSelectedCustomer] = useState(MOCK_CUSTOMERS[0]);
  const [isSnapshotOpen, setIsSnapshotOpen] = useState(false);
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [committedDirectives, setCommittedDirectives] = useState<string[]>([]);
  const [snapshotStatus, setSnapshotStatus] = useState<'idle' | 'generating' | 'ready'>('idle');

  // Subtle live jitter for metrics
  const [metricJitter, setMetricJitter] = useState({ generation: 0, efficiency: 0 });

  useEffect(() => {
    const jitterInterval = setInterval(() => {
      setMetricJitter({
        generation: (Math.random() - 0.5) * 5,
        efficiency: (Math.random() - 0.5) * 0.1
      });
    }, 3000);
    return () => clearInterval(jitterInterval);
  }, []);

  const handleDownloadTrace = () => {
    setSnapshotStatus('generating');
    setTimeout(() => {
      setSnapshotStatus('ready');
      // Create a dummy blob download
      const blob = new Blob(["SunCube AI - Audit Trace Package - " + selectedCustomer.id], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `Audit_Trace_${selectedCustomer.id}_${Date.now()}.txt`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      
      setTimeout(() => setSnapshotStatus('idle'), 3000);
    }, 2500);
  };

  const contextualMetric = useMemo(() => {
    switch (selectedCustomer.id) {
      case 'C-501': return { label: 'Operational Integrity', value: 'OPTIMAL', color: 'text-green-500', trend: 'STABLE' };
      case 'C-502': return { label: 'Maintenance Risk', value: 'LOW-MID', color: 'text-orange-500', trend: 'FLUCTUATING' };
      case 'C-503': return { label: 'Grid Stability Impact', value: 'NOMINAL', color: 'text-blue-500', trend: 'PEAKED' };
      default: return { label: 'Environmental Stress', value: 'MODERATE', color: 'text-slate-400', trend: 'UNTRACKED' };
    }
  }, [selectedCustomer.id]);

  const isCommitted = committedDirectives.includes(selectedCustomer.id);

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom duration-700 h-full flex flex-col">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="text-3xl font-bold tracking-tight uppercase tracking-tighter">Asset Intelligence Explorer</h3>
          <p className="text-slate-500 font-mono text-xs uppercase tracking-widest mt-1">Deep Metadata Sync // Global Installation Base</p>
        </div>
        <div className="w-full md:w-96">
          <input 
            type="text" 
            placeholder="SEARCH ASSET ID / CLIENT..." 
            className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl px-6 py-4 outline-none focus:ring-1 ring-orange-500 transition-all font-mono text-xs uppercase tracking-widest text-slate-300"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8 flex-1 min-h-0">
        <div className="xl:col-span-1 glass-panel rounded-3xl border border-slate-800 flex flex-col bg-slate-900/10 overflow-hidden">
          <div className="p-5 border-b border-slate-800 text-[10px] font-bold uppercase tracking-widest text-slate-500 bg-slate-800/20">
            Recent Global Engagements
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {MOCK_CUSTOMERS.map((c, i) => (
              <div 
                key={i} 
                onClick={() => setSelectedCustomer(c)}
                className={`
                  p-5 border-b border-slate-800/30 cursor-pointer transition-all relative group
                  ${selectedCustomer.id === c.id ? 'bg-orange-500/5 border-r-4 border-r-orange-500' : 'hover:bg-slate-800/50'}
                `}
              >
                <p className="font-bold text-sm mb-1 text-slate-200 uppercase tracking-tight group-hover:text-orange-500 transition-colors">{c.name}</p>
                <div className="flex justify-between items-center text-[9px] font-mono tracking-widest">
                  <span className="text-slate-500 uppercase">{c.systemModel}</span>
                  <span className={c.activeTickets > 0 ? 'text-orange-500 font-bold animate-pulse' : 'text-slate-600'}>
                    {c.activeTickets > 0 ? `[!] ${c.activeTickets} ACTIVE` : 'NOMINAL'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-3 space-y-8 overflow-y-auto pr-4 custom-scrollbar">
          <div className="glass-panel rounded-3xl p-6 md:p-10 relative overflow-hidden border border-slate-800 bg-slate-900/20">
             <div className="absolute inset-0 animated-grid opacity-10 pointer-events-none"></div>
             
             <div className="relative z-10">
                <div className="flex flex-col lg:flex-row justify-between items-start mb-10 gap-6">
                  <div className="flex gap-4 md:gap-8 items-center">
                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-3xl bg-orange-600 flex items-center justify-center font-bold text-2xl md:text-3xl text-white shadow-2xl shadow-orange-500/30 ring-4 ring-orange-500/10">
                      {selectedCustomer.name[0]}
                    </div>
                    <div>
                      <h4 className="text-3xl md:text-4xl font-extrabold tracking-tighter text-white uppercase">{selectedCustomer.name}</h4>
                      <p className="text-slate-500 font-mono text-sm tracking-widest uppercase mt-1">{selectedCustomer.id} // {selectedCustomer.location}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-4 w-full lg:w-auto">
                    <button 
                      onClick={() => { setIsSnapshotOpen(true); setSnapshotStatus('idle'); }}
                      className="flex-1 lg:flex-none px-6 py-3 bg-slate-800 border border-slate-700 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-slate-700 transition-all text-slate-300 hover:text-white"
                    >
                      System Snapshot
                    </button>
                    <button 
                      onClick={() => setIsTicketModalOpen(true)}
                      className="flex-1 lg:flex-none px-6 py-3 bg-orange-600 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-orange-500 transition-all hover:shadow-lg shadow-orange-500/20 active:scale-95"
                    >
                      Raise Authority Ticket
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="bg-slate-900/80 rounded-3xl p-8 border border-slate-800 hover-elevate group overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-orange-500/5 blur-xl group-hover:bg-orange-500/10 transition-all"></div>
                    <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.2em] mb-4">Total Energy Generation</p>
                    <div className="flex items-baseline gap-2 mb-2 relative z-10">
                      <span className="text-4xl font-bold tabular-nums text-white group-hover:text-orange-500 transition-colors tracking-tighter">
                        {(selectedCustomer.totalGeneration + metricJitter.generation).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </span>
                      <span className="text-xs text-slate-600 font-mono tracking-widest">KWH</span>
                    </div>
                    <p className="text-[10px] text-green-500 font-bold uppercase flex items-center gap-1 tracking-widest animate-in fade-in slide-in-from-left duration-1000">
                      <span className="text-lg">↑</span> 12.4% above prediction
                    </p>
                  </div>

                  <div className="bg-slate-900/80 rounded-3xl p-8 border border-slate-800 hover-elevate group relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/5 blur-xl group-hover:bg-blue-500/10 transition-all"></div>
                    <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.2em] mb-4">Node Efficiency Index</p>
                    <div className="flex items-baseline gap-2 mb-3 relative z-10">
                      <span className="text-4xl font-bold tabular-nums text-white tracking-tighter">
                        {(selectedCustomer.efficiency + metricJitter.efficiency).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden shadow-inner">
                       <div className="h-full bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)] transition-all duration-1000" style={{ width: `${selectedCustomer.efficiency}%` }}></div>
                    </div>
                  </div>

                  <div className="bg-slate-900/80 rounded-3xl p-8 border border-slate-800 hover-elevate group relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-slate-500/5 blur-xl group-hover:bg-slate-500/10 transition-all"></div>
                    <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.2em] mb-4">{contextualMetric.label}</p>
                    <div className="flex items-center gap-2 mb-3 relative z-10">
                       <span className={`w-2.5 h-2.5 rounded-full ${contextualMetric.color} animate-pulse`}></span>
                       <span className={`text-2xl font-bold uppercase tracking-tighter ${contextualMetric.color}`}>{contextualMetric.value}</span>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-relaxed font-mono italic uppercase tracking-tighter">TREND: {contextualMetric.trend} // STABILITY VERIFIED.</p>
                  </div>
                </div>
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-10">
            <div className="glass-panel rounded-3xl p-8 border border-slate-800">
              <h5 className="font-bold text-sm text-white uppercase tracking-widest mb-8 border-b border-slate-800 pb-4">Incident Sequence Ledger</h5>
              <div className="space-y-8">
                {[1,2,3].map(i => (
                  <div key={i} className="flex gap-6 relative group cursor-pointer">
                    {i < 3 && <div className="absolute left-3 top-10 bottom-0 w-[1px] bg-slate-800"></div>}
                    <div className="w-6 h-6 rounded-lg bg-slate-800 border border-slate-700 shrink-0 z-10 flex items-center justify-center group-hover:border-orange-500 transition-all shadow-sm">
                       <div className="w-1.5 h-1.5 rounded-full bg-orange-500 group-hover:scale-125 transition-transform"></div>
                    </div>
                    <div className="flex-1">
                      <p className="text-[10px] text-slate-500 font-mono mb-1 uppercase tracking-widest">OCT 2{i}, 2023 // 14:20:00</p>
                      <p className="text-sm font-bold text-slate-200 group-hover:text-orange-500 transition-colors uppercase tracking-tight">System Compliance Verification</p>
                      <p className="text-[11px] text-slate-500 mt-2 leading-relaxed italic border-l border-slate-800 pl-3">Unit #0{i} ground isolation resistance measured at 500MΩ. Sector performance verified nominal by Tech Sarah Jenkins.</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-3xl p-8 border border-slate-800 flex flex-col">
              <h5 className="font-bold text-sm text-white uppercase tracking-widest mb-8 border-b border-slate-800 pb-4 flex items-center gap-3">
                <Icons.AI /> Decision Support Analytics
              </h5>
              <div className="p-6 rounded-2xl bg-orange-500/5 border border-orange-500/10 mb-8 relative group">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                   <Icons.AI />
                </div>
                <p className="text-[10px] font-bold text-orange-500 uppercase tracking-[0.3em] mb-4">AI Predictive Insight</p>
                <p className="text-xs text-orange-100/80 leading-relaxed italic border-l-2 border-orange-500/30 pl-4 py-1 mb-4">
                  "Historical pattern 0x88-Z identifies 84% probability of panel degradation in SE array. Corrosive environment detected (Coastal Sector 4). Preventive cleaning cycle recommended within 14 days."
                </p>
                <div className="flex items-center gap-3">
                   <div className="h-1 flex-1 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-orange-500 transition-all duration-1000" style={{ width: '84%' }}></div>
                   </div>
                   <span className="text-[9px] font-mono text-orange-500 font-bold uppercase tracking-widest">84% Risk Level</span>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs border-b border-slate-800 pb-3">
                   <span className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">Confidence Index</span>
                   <span className="text-orange-500 font-mono font-bold tracking-tighter">0.887 / 1.0</span>
                </div>
                <div className="flex justify-between items-center text-xs border-b border-slate-800 pb-3">
                   <span className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">Strategic Recommendation</span>
                   <span className="text-white font-bold uppercase bg-orange-500/20 px-3 py-1 rounded-xl border border-orange-500/30 text-[9px] tracking-widest">Preventive Wash Cycle</span>
                </div>
              </div>

              <div className="mt-auto pt-10">
                {isCommitted ? (
                  <div className="w-full py-4 bg-green-500/10 text-green-500 text-center font-bold rounded-2xl text-[10px] uppercase tracking-widest border border-green-500/30 animate-in fade-in duration-500">
                    ✓ Directive Authorized & Committed
                  </div>
                ) : (
                  <button 
                    onClick={() => setIsTicketModalOpen(true)}
                    className="w-full py-4 bg-orange-600 text-white font-bold rounded-2xl text-[10px] uppercase tracking-[0.2em] hover:bg-orange-500 transition-all shadow-lg shadow-orange-500/20 active:scale-95"
                  >
                    Commit AI Directive
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <AuthorityTicketModal 
        isOpen={isTicketModalOpen} 
        onClose={() => setIsTicketModalOpen(false)} 
        customerName={selectedCustomer.name} 
        onSuccess={() => {
           setCommittedDirectives(prev => [...prev, selectedCustomer.id]);
        }}
      />

      {/* Snapshot Modal */}
      {isSnapshotOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={() => setIsSnapshotOpen(false)}></div>
          <div className="relative glass-panel rounded-3xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-300 border border-orange-500/30 shadow-2xl">
            <div className="p-8 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
              <h3 className="text-xl font-bold text-orange-500 uppercase tracking-widest">System Snapshot // {selectedCustomer.name}</h3>
              <button onClick={() => setIsSnapshotOpen(false)} className="text-slate-500 hover:text-white text-2xl">&times;</button>
            </div>
            <div className="p-10 space-y-8 bg-[#020617] max-h-[80vh] overflow-y-auto custom-scrollbar">
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {[
                    { l: 'Network Latency', v: '12ms', s: 'green' },
                    { l: 'Coolant Flow', v: '4.2 L/m', s: 'green' },
                    { l: 'Thermal Load', v: '68°C', s: 'orange' },
                    { l: 'Storage Level', v: '94%', s: 'green' },
                  ].map((stat, i) => (
                    <div key={i} className="p-6 bg-slate-900/50 border border-slate-800 rounded-3xl group hover:border-orange-500/30 transition-all">
                       <p className="text-[9px] text-slate-500 uppercase font-bold mb-1 tracking-widest">{stat.l}</p>
                       <p className={`text-2xl font-bold tracking-tighter ${stat.s === 'orange' ? 'text-orange-500' : 'text-green-500'}`}>{stat.v}</p>
                    </div>
                  ))}
               </div>
               <p className="text-[10px] text-slate-500 font-mono italic leading-relaxed uppercase tracking-widest border-l border-slate-800 pl-4 py-1">REAL-TIME DATASTREAM: Node Zeta-9 reporting nominal performance variables. No immediate intervention required outside of suggested AI maintenance cycle.</p>
               
               <div className="space-y-4 pt-4">
                 {snapshotStatus === 'ready' && (
                   <p className="text-green-500 font-bold text-center text-[10px] uppercase tracking-widest animate-in fade-in slide-in-from-top-2">✓ Encrypted audit trace generated successfully</p>
                 )}
                 <button 
                    onClick={handleDownloadTrace} 
                    disabled={snapshotStatus !== 'idle'}
                    className={`w-full py-4 font-bold rounded-2xl text-[10px] uppercase tracking-widest border transition-all flex items-center justify-center gap-2
                      ${snapshotStatus === 'generating' ? 'bg-orange-900/20 border-orange-500/30 text-orange-500' : 
                        snapshotStatus === 'ready' ? 'bg-green-600 text-white border-green-500' : 
                        'bg-slate-800 text-slate-300 border-slate-700 hover:border-orange-500 hover:text-white'}
                    `}
                 >
                   {snapshotStatus === 'idle' && 'Download Encrypted Audit Trace'}
                   {snapshotStatus === 'generating' && <><span className="animate-spin w-3 h-3 border-2 border-white/30 border-t-white rounded-full"></span> Preparing Audit Package...</>}
                   {snapshotStatus === 'ready' && 'Seal Downloaded'}
                 </button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerIntelligence;