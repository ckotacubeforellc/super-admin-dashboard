/**
 * AIAlerts.tsx
 * 
 * PURPOSE: Predictive Maintenance & Risk Mitigation Command.
 * CHANGES:
 * - Functional Action Loops: "Work Order", "Assign Specialist", and "Dismiss" now update local state and provide UI feedback.
 * - Digital Twin: Integrated full-screen visualization with SVG-based orbital motion.
 * - Risk Matrix: Reworked visualization with animated clusters and strategic legends.
 * - Responsive Hardening: Implemented stackable cards for mobile and enhanced tablet layouts.
 * 
 * STATE MANAGEMENT: Local component state simulates session-based persistence of authority actions.
 */
import React, { useState, useMemo, useEffect } from 'react';
import { MOCK_ALERTS, MOCK_TECHNICIANS } from '../mockData';
import { Icons, COLORS } from '../constants';
import { AIAlert, Technician } from '../types';

// --- SUB-COMPONENTS & MODALS ---

const SpecialistPickerModal = ({ isOpen, onClose, onAssign }: any) => {
  const [selectedTechId, setSelectedTechId] = useState<string | null>(null);
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[600] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" onClick={onClose}></div>
      <div className="relative glass-panel rounded-3xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-300 border border-orange-500/30 shadow-2xl flex flex-col max-h-[90vh]">
        <div className="p-8 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <div>
            <h3 className="text-xl font-bold text-orange-500 uppercase tracking-widest">Resource Allocation: Specialist Search</h3>
            <p className="text-[10px] text-slate-500 font-mono mt-1 uppercase tracking-widest">Filtering for predictive maintenance certifications...</p>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white text-2xl transition-all">&times;</button>
        </div>
        <div className="p-8 overflow-y-auto custom-scrollbar grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#020617]">
          {MOCK_TECHNICIANS.map((tech) => (
            <div 
              key={tech.id} 
              onClick={() => setSelectedTechId(tech.id)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer group relative flex items-center gap-4 ${
                selectedTechId === tech.id 
                ? 'bg-orange-500/10 border-orange-500/50 shadow-[0_0_20px_rgba(249,115,22,0.1)]' 
                : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-800 border border-slate-700 shrink-0">
                <img src={`https://picsum.photos/seed/${tech.id}/48`} alt="" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-white uppercase truncate group-hover:text-orange-500 transition-colors">{tech.name}</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {tech.skills.slice(0, 2).map(s => (
                    <span key={s} className="text-[7px] bg-slate-950 px-1 py-0.5 rounded text-slate-500 uppercase font-mono">{s}</span>
                  ))}
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-orange-500">{tech.complianceScore}% Match</p>
                <p className={`text-[8px] font-bold mt-0.5 ${tech.status === 'AVAILABLE' ? 'text-green-500' : 'text-slate-600'}`}>
                  {tech.status}
                </p>
              </div>
            </div>
          ))}
        </div>
        <div className="p-8 border-t border-slate-800 bg-slate-900/50">
          <button 
            disabled={!selectedTechId}
            onClick={() => {
              const tech = MOCK_TECHNICIANS.find(t => t.id === selectedTechId);
              onAssign(tech);
              onClose();
            }}
            className="w-full py-4 bg-orange-600 text-white font-bold rounded-xl text-[10px] uppercase tracking-widest hover:bg-orange-500 transition-all shadow-lg shadow-orange-500/20 disabled:opacity-30 active:scale-95"
          >
            Authorize Assignment Sequence
          </button>
        </div>
      </div>
    </div>
  );
};

const WorkOrderModal = ({ isOpen, onClose, alert, onConfirm }: any) => {
  const [params, setParams] = useState(`ISSUE: ${alert?.type}\nTARGET: ${alert?.targetName}\nDESCRIPTION: ${alert?.description}\nACTION: Immediate telemetric sync and field inspection required.`);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      onConfirm();
      onClose();
      setIsSubmitting(false);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[600] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" onClick={onClose}></div>
      <div className="relative glass-panel rounded-3xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-300 border border-orange-500/30 shadow-2xl">
        <div className="p-8 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center">
          <h3 className="text-xl font-bold text-orange-500 uppercase tracking-widest">Protocol: Work Order Generation</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white text-2xl">&times;</button>
        </div>
        <div className="p-10 bg-[#020617] space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Target Context</label>
            <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-xl text-xs text-slate-300 font-mono">
              ASSET_ID: {alert?.targetId} <br />
              SEVERITY: {alert?.severity}
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Mission Parameters</label>
            <textarea 
              rows={6}
              value={params}
              onChange={(e) => setParams(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 outline-none focus:ring-1 ring-orange-500 font-mono italic"
            />
          </div>
          <div className="pt-4 flex gap-4">
            <button onClick={onClose} className="flex-1 py-4 bg-slate-800 text-slate-400 font-bold rounded-xl text-[10px] uppercase tracking-widest hover:bg-slate-700 transition-all">Abort</button>
            <button 
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex-2 grow py-4 bg-orange-600 text-white font-bold rounded-xl text-[10px] uppercase tracking-widest hover:bg-orange-500 transition-all shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <><span className="animate-spin w-3 h-3 border-2 border-white/30 border-t-white rounded-full"></span> SEALING LEDGER...</>
              ) : 'Confirm & Commit Work Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const DigitalTwinModal = ({ isOpen, onClose, alert }: any) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[700] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/95 backdrop-blur-2xl" onClick={onClose}></div>
      <div className="relative w-full h-full max-w-7xl max-h-[90vh] glass-panel rounded-3xl border border-orange-500/20 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-500">
        <div className="p-8 flex justify-between items-center border-b border-white/5">
          <div>
            <h3 className="text-2xl font-black tracking-tighter text-white uppercase italic">Digital Twin Authorization // {alert?.targetId}</h3>
            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-[0.4em] mt-1">Real-time Telemetry Overlay Active</p>
          </div>
          <button onClick={onClose} className="px-6 py-2 bg-white/5 hover:bg-white/10 rounded-full text-xs font-bold text-slate-400 uppercase tracking-widest transition-all">Deactivate Link</button>
        </div>
        
        <div className="flex-1 relative flex items-center justify-center overflow-hidden">
          {/* Motion Graphics Visualization */}
          <svg className="absolute w-full h-full opacity-40 pointer-events-none" viewBox="0 0 1000 1000">
             <defs>
               <radialGradient id="ringGrad" cx="50%" cy="50%" r="50%">
                 <stop offset="0%" stopColor="#f97316" stopOpacity="0" />
                 <stop offset="100%" stopColor="#f97316" stopOpacity="0.4" />
               </radialGradient>
             </defs>
             {/* Orbiting Rings */}
             <circle cx="500" cy="500" r="300" fill="none" stroke="url(#ringGrad)" strokeWidth="0.5" strokeDasharray="10 20">
               <animateTransform attributeName="transform" type="rotate" from="0 500 500" to="360 500 500" dur="40s" repeatCount="indefinite" />
             </circle>
             <circle cx="500" cy="500" r="200" fill="none" stroke="#3b82f6" strokeWidth="0.5" strokeOpacity="0.2" strokeDasharray="5 5">
               <animateTransform attributeName="transform" type="rotate" from="360 500 500" to="0 500 500" dur="25s" repeatCount="indefinite" />
             </circle>
             <g style={{ transformOrigin: 'center', animation: 'orbit-rotate 60s linear infinite' }}>
                <circle cx="800" cy="500" r="4" fill="#f97316" className="animate-pulse" />
             </g>
          </svg>

          <div className="relative z-10 w-full h-full grid grid-cols-12 gap-6 p-10">
            {/* Telemetry HUDs */}
            <div className="col-span-3 space-y-6">
              {[
                { l: 'Thermal Variance', v: '68.2°C', t: 'Critical Threshold' },
                { l: 'Voltage Drift', v: '0.04v', t: 'Stable' },
                { l: 'Grid Sync', v: '99.8%', t: 'Optimal' },
              ].map((hud, i) => (
                <div key={i} className="p-6 bg-black/40 border border-white/5 rounded-2xl backdrop-blur-md">
                   <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">{hud.l}</p>
                   <p className="text-2xl font-black text-white tracking-tighter">{hud.v}</p>
                   <p className="text-[8px] text-orange-500/70 font-mono mt-1 uppercase">{hud.t}</p>
                </div>
              ))}
            </div>

            <div className="col-span-6 flex items-center justify-center">
              <div className="w-80 h-80 bg-orange-600/10 rounded-full flex items-center justify-center relative">
                 <div className="absolute inset-0 rounded-full border border-orange-500/20 animate-ping"></div>
                 <div className="w-64 h-64 bg-slate-900 border border-orange-500/40 rounded-3xl flex items-center justify-center shadow-[0_0_60px_rgba(249,115,22,0.1)]">
                    <Icons.AI />
                 </div>
              </div>
            </div>

            <div className="col-span-3 space-y-6">
               <div className="p-6 bg-slate-900/40 border border-white/5 rounded-2xl">
                 <h5 className="text-[10px] font-bold text-slate-400 uppercase mb-4 tracking-widest">Predictive Vector Flow</h5>
                 <div className="space-y-4">
                    {[1,2,3,4].map(j => (
                      <div key={j} className="h-1 bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-orange-500/60" 
                          style={{ width: `${Math.random() * 80 + 20}%`, transition: 'width 2s' }}
                        ></div>
                      </div>
                    ))}
                 </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- MAIN COMPONENT ---

const AIAlerts: React.FC = () => {
  // Use local state to manage alert lifecycle (assigned specialist, monitored status, etc.)
  const [alerts, setAlerts] = useState<any[]>(
    MOCK_ALERTS.map(a => ({ 
      ...a, 
      assignedSpecialist: null, 
      status: 'PREDICTED', 
      isWorkOrderGenerated: false 
    }))
  );

  const [activeModal, setActiveModal] = useState<{ type: string, alert: any } | null>(null);

  const updateAlert = (id: string, updates: any) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
  };

  const currentAlert = activeModal?.alert;

  return (
    <div className="space-y-8 animate-in fade-in duration-700 h-full overflow-y-auto pr-2 custom-scrollbar pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h3 className="text-3xl font-extrabold tracking-tight text-white uppercase leading-none">Predictive Engine</h3>
          <p className="text-slate-500 font-mono text-[10px] uppercase tracking-[0.4em] mt-2 italic">Systemic Risk Matrix // 0.94 Fleet Accuracy</p>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <div className="flex-1 md:flex-none p-5 bg-slate-900/50 border border-slate-800 rounded-2xl text-center md:min-w-[160px] shadow-lg">
            <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest mb-1">Prevented Loss</p>
            <p className="text-2xl font-black text-green-500 tabular-nums">$12,400 <span className="text-[10px] font-mono text-slate-700">/MO</span></p>
          </div>
          <div className="flex-1 md:flex-none p-5 bg-slate-900/50 border border-slate-800 rounded-2xl text-center md:min-w-[160px] shadow-lg">
            <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest mb-1">Global Confidence</p>
            <p className="text-2xl font-black text-orange-500 tabular-nums">92.4%</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-1 gap-6">
        {alerts.map((alert) => (
          <div 
            key={alert.id} 
            className={`
              glass-panel rounded-3xl overflow-hidden flex flex-col xl:flex-row border transition-all duration-300 group relative
              ${alert.status === 'MONITORED' ? 'opacity-40 grayscale pointer-events-none scale-[0.98]' : 'hover:border-orange-500/30 hover-elevate'}
              ${alert.severity === 'CRITICAL' ? 'border-red-900/20 shadow-[inset_0_0_20px_rgba(239,68,68,0.03)]' : 'border-slate-800'}
            `}
          >
            {/* Sidebar Context */}
            <div className="xl:w-80 p-8 xl:p-10 bg-slate-800/20 flex flex-col border-b xl:border-b-0 xl:border-r border-slate-800/50 shrink-0">
               <div className="flex items-center gap-2 mb-4">
                  <span className={`w-2 h-2 rounded-full ${alert.severity === 'CRITICAL' ? 'bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-orange-500'}`}></span>
                  <span className={`text-[10px] font-bold uppercase tracking-[0.2em] ${alert.severity === 'CRITICAL' ? 'text-red-400' : 'text-orange-400'}`}>
                    {alert.severity} RISK
                  </span>
               </div>
               <h4 className="text-2xl font-black text-white mb-1 uppercase tracking-tighter italic">{alert.targetName}</h4>
               <p className="text-[10px] text-slate-600 mb-8 font-mono uppercase tracking-widest">{alert.id} // {alert.targetId}</p>
               
               <div className="mt-auto flex flex-col gap-1">
                 <p className="text-[9px] text-slate-600 uppercase font-bold tracking-tighter">Forecast Window</p>
                 <p className="text-sm font-bold text-slate-200 uppercase tracking-tight">{alert.timeframe}</p>
               </div>
            </div>

            {/* Main Content & Actions */}
            <div className="flex-1 p-8 xl:p-10 flex flex-col relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
                 <Icons.AI />
               </div>

               <div className="flex flex-col md:flex-row justify-between items-start mb-8 relative z-10 gap-6">
                 <div className="flex-1 max-w-2xl">
                    <h5 className="text-xl font-bold text-white mb-3 uppercase tracking-tight">{alert.type.replace('_', ' ')}</h5>
                    <p className="text-sm text-slate-400 leading-relaxed italic pr-4">"{alert.description}"</p>
                 </div>
                 <div className="text-left md:text-right shrink-0">
                    <p className="text-[9px] text-slate-600 uppercase font-bold mb-2 tracking-widest">Confidence Score</p>
                    <div className="flex items-center gap-4">
                      <div className="w-32 h-1.5 bg-slate-800 rounded-full overflow-hidden shadow-inner">
                        <div 
                          className="h-full bg-orange-500 shadow-[0_0_12px_rgba(249,115,22,0.4)] transition-all duration-1000" 
                          style={{ width: `${alert.confidence * 100}%` }}
                        ></div>
                      </div>
                      <span className="font-mono text-orange-500 font-bold text-sm">{(alert.confidence * 100).toFixed(0)}%</span>
                    </div>

                    {alert.assignedSpecialist && (
                      <div className="mt-6 flex items-center gap-3 md:justify-end animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="text-right">
                          <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest">Assigned Tech</p>
                          <p className="text-[10px] text-white font-bold uppercase">{alert.assignedSpecialist.name}</p>
                        </div>
                        <img src={`https://picsum.photos/seed/${alert.assignedSpecialist.id}/32`} alt="" className="w-8 h-8 rounded-lg border border-orange-500/30" />
                      </div>
                    )}
                 </div>
               </div>

               <div className="mt-auto flex flex-wrap gap-3 xl:gap-4 border-t border-slate-800 pt-8 relative z-10">
                  <button 
                    disabled={alert.isWorkOrderGenerated}
                    onClick={() => setActiveModal({ type: 'work-order', alert })}
                    className={`px-6 py-3 font-bold rounded-xl text-[10px] uppercase tracking-widest transition-all shadow-lg active:scale-95 flex items-center gap-2 ${
                      alert.isWorkOrderGenerated ? 'bg-green-600/20 text-green-500 border border-green-500/30' : 'bg-orange-600 text-white hover:bg-orange-500 shadow-orange-500/20'
                    }`}
                  >
                    {alert.isWorkOrderGenerated ? '✓ Work Order Sealed' : 'Generate Work Order'}
                  </button>
                  <button 
                    onClick={() => setActiveModal({ type: 'assign', alert })}
                    className="px-6 py-3 bg-slate-800 text-slate-300 font-bold rounded-xl text-[10px] uppercase tracking-widest hover:bg-slate-700 hover:text-white transition-colors border border-slate-700 active:scale-95"
                  >
                    {alert.assignedSpecialist ? 'Reassign Specialist' : 'Assign Specialist'}
                  </button>
                  <button 
                    onClick={() => updateAlert(alert.id, { status: 'MONITORED' })}
                    className="px-6 py-3 border border-slate-800 text-slate-500 font-bold rounded-xl text-[10px] uppercase tracking-widest hover:border-slate-600 hover:text-slate-300 transition-all active:scale-95"
                  >
                    Dismiss – Monitored
                  </button>
                  <div className="flex-1 min-w-[20px] hidden md:block"></div>
                  <button 
                    onClick={() => setActiveModal({ type: 'digital-twin', alert })}
                    className="px-4 py-2 text-slate-600 hover:text-orange-500 transition-colors flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest group active:scale-95"
                  >
                    View Digital Twin
                    <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
                  </button>
               </div>
            </div>
          </div>
        ))}
      </div>

      {/* Reworked Systemic Risk Matrix */}
      <div className="glass-panel rounded-3xl p-10 bg-slate-900/40 border border-slate-800 relative overflow-hidden group">
         <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent opacity-50"></div>
         
         <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 relative z-10 gap-4">
            <div>
              <h4 className="text-sm font-black text-white uppercase tracking-[0.4em] italic">Systemic Risk Matrix Matrix // Aggregate Visualization</h4>
              <p className="text-[10px] text-slate-500 font-mono mt-1 uppercase tracking-widest">Real-time cross-sector failure probability mapping</p>
            </div>
            <div className="flex flex-wrap gap-6">
               <div className="flex items-center gap-2">
                 <span className="w-3 h-3 rounded-full bg-blue-500/40 border border-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]"></span>
                 <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Low Latency Clusters</span>
               </div>
               <div className="flex items-center gap-2">
                 <span className="w-3 h-3 rounded-full bg-orange-500/40 border border-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.3)] animate-pulse"></span>
                 <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Event Horizon</span>
               </div>
               <div className="flex items-center gap-2">
                 <span className="w-3 h-3 rounded-full bg-red-500/40 border border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.3)] animate-ping"></span>
                 <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Failure Vectors</span>
               </div>
            </div>
         </div>
         
         <div className="h-[250px] w-full flex items-end gap-1.5 pb-4 relative z-10">
           {Array.from({length: 60}).map((_, i) => {
             const h = Math.random() * 80 + 10;
             const isHigh = h > 70;
             const isMid = h > 40 && h <= 70;
             
             return (
               <div 
                 key={i} 
                 className={`
                   flex-1 rounded-t cursor-help relative group/bar transition-all duration-700 ease-out
                   ${isHigh ? 'bg-red-500/40 hover:bg-red-500' : isMid ? 'bg-orange-500/40 hover:bg-orange-500' : 'bg-blue-500/40 hover:bg-blue-500'}
                 `}
                 style={{ 
                   height: `${h}%`,
                   animation: `grow-up 1s ease-out ${i * 0.02}s forwards`,
                   opacity: 0
                 }}
               >
                 <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 hidden group-hover/bar:block bg-slate-950 border border-orange-500/30 p-3 rounded-xl shadow-2xl z-50 min-w-[120px] animate-in fade-in zoom-in-95 duration-200">
                   <p className="text-[8px] font-mono text-slate-500 uppercase tracking-widest border-b border-white/5 pb-1 mb-2">Cluster Sequence {i}</p>
                   <p className={`text-xs font-black tracking-tighter uppercase ${isHigh ? 'text-red-500' : isMid ? 'text-orange-500' : 'text-blue-500'}`}>
                     RISK {(h / 100).toFixed(3)}
                   </p>
                   <p className="text-[7px] text-slate-400 mt-1 uppercase font-bold italic">Status: {isHigh ? 'IMMINENT FAILURE' : isMid ? 'MODERATE DRIFT' : 'NOMINAL'}</p>
                 </div>
               </div>
             );
           })}
         </div>

         <div className="flex justify-between text-[9px] text-slate-600 uppercase font-bold tracking-[0.3em] mt-4 border-t border-slate-800 pt-6 relative z-10 italic">
            <span>Historical Baseline</span>
            <span className="text-orange-500/50">Current Event Horizon Prediction Stream</span>
            <span>Forecast Termination Point</span>
         </div>
      </div>

      {/* MODAL CONTROLLERS */}

      <SpecialistPickerModal 
        isOpen={activeModal?.type === 'assign'}
        onClose={() => setActiveModal(null)}
        onAssign={(tech: Technician) => {
          updateAlert(currentAlert.id, { assignedSpecialist: tech });
        }}
      />

      <WorkOrderModal 
        isOpen={activeModal?.type === 'work-order'}
        onClose={() => setActiveModal(null)}
        alert={currentAlert}
        onConfirm={() => {
          updateAlert(currentAlert.id, { isWorkOrderGenerated: true });
        }}
      />

      <DigitalTwinModal 
        isOpen={activeModal?.type === 'digital-twin'}
        onClose={() => setActiveModal(null)}
        alert={currentAlert}
      />

      {/* Keyframe for Risk Matrix Animation */}
      <style>{`
        @keyframes grow-up {
          from { height: 0; opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default AIAlerts;
