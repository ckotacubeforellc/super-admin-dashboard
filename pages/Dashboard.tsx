
/**
 * PURPOSE: Global Overview Page.
 * RESPONSIBILITY: Aggregates system health, active events, and fleet-wide KPI visualization.
 * FIXED: 
 *   - 1: Top 4 metric tile layout and interaction fixes.
 *   - 2: Live Intelligence unique alerts and functional buttons.
 *   - 3: AI Maintenance Queue individual/batch approval simulation.
 */
import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { COLORS, Icons } from '../constants';
// Fixed: Using wildcard import to resolve 'no exported member' TypeScript error for useNavigate
import * as RouterDom from 'react-router-dom';
const { useNavigate } = RouterDom;

const MOCK_DATA_SETS: Record<string, any[]> = {
  Today: [
    { name: '00:00', active: 14500 }, { name: '04:00', active: 15200 }, { name: '08:00', active: 16000 },
    { name: '12:00', active: 18500 }, { name: '16:00', active: 17800 }, { name: '20:00', active: 18000 }, { name: '23:59', active: 18504 },
  ],
  Week: [
    { name: 'Mon', active: 12000 }, { name: 'Tue', active: 13500 }, { name: 'Wed', active: 15000 },
    { name: 'Thu', active: 14800 }, { name: 'Fri', active: 17000 }, { name: 'Sat', active: 18200 }, { name: 'Sun', active: 18504 },
  ],
  Month: [
    { name: 'Wk 1', active: 11000 }, { name: 'Wk 2', active: 14000 }, { name: 'Wk 3', active: 16500 }, { name: 'Wk 4', active: 18504 },
  ]
};

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children?: React.ReactNode;
  theme?: 'stars' | 'galaxy' | 'nebula' | 'default';
}

const DashboardModal = ({ isOpen, onClose, title, children, theme = 'default' }: ModalProps) => {
  if (!isOpen) return null;
  const themeClasses = {
    stars: 'modal-cosmic-stars',
    galaxy: 'modal-cosmic-galaxy',
    nebula: 'modal-cosmic-nebula',
    default: ''
  };
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose}></div>
      <div className="relative glass-panel rounded-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-300 shadow-2xl border border-orange-500/20">
        <div className={`absolute inset-0 opacity-20 pointer-events-none ${themeClasses[theme]}`}></div>
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50 relative z-10">
          <h3 className="text-xl font-bold text-orange-500 font-mono tracking-tighter uppercase">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-all">&times;</button>
        </div>
        <div className="p-8 max-h-[80vh] overflow-y-auto bg-[#020617]/80 custom-scrollbar relative z-10">
          {children}
        </div>
      </div>
    </div>
  );
};

// Motion components for Issue 1
const MicroSparkline = ({ color }: { color: string }) => (
  <svg className="w-24 h-12 opacity-60" viewBox="0 0 100 40">
    <path
      d="M0 35 Q 25 10, 50 30 T 100 5"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    >
      <animate attributeName="d" values="M0 35 Q 25 10, 50 30 T 100 5; M0 30 Q 25 40, 50 10 T 100 35; M0 35 Q 25 10, 50 30 T 100 5" dur="4s" repeatCount="indefinite" />
    </path>
    <circle cx="100" cy="5" r="2" fill={color}>
        <animate attributeName="cy" values="5; 35; 5" dur="4s" repeatCount="indefinite" />
        <animate attributeName="cx" values="100; 100; 100" dur="4s" repeatCount="indefinite" />
    </circle>
  </svg>
);

const MicroArc = ({ color }: { color: string }) => (
  <svg className="w-16 h-16 opacity-60" viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="16" fill="none" stroke="#1e293b" strokeWidth="2" strokeDasharray="100" />
    <circle cx="20" cy="20" r="16" fill="none" stroke={color} strokeWidth="2" strokeDasharray="100" strokeDashoffset="40">
      <animate attributeName="stroke-dashoffset" values="100; 20; 100" dur="3s" repeatCount="indefinite" />
      <animateTransform attributeName="transform" type="rotate" from="0 20 20" to="360 20 20" dur="10s" repeatCount="indefinite" />
    </circle>
  </svg>
);

const BrainPulse = ({ color }: { color: string }) => (
    <svg className="w-16 h-16 opacity-60" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="4" fill={color} />
        <circle cx="20" cy="20" r="10" fill="none" stroke={color} strokeWidth="1" opacity="0.4">
            <animate attributeName="r" values="8; 14; 8" dur="2s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.4; 0; 0.4" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx="20" cy="20" r="18" fill="none" stroke={color} strokeWidth="0.5" opacity="0.2">
            <animate attributeName="r" values="14; 20; 14" dur="2s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.2; 0; 0.2" dur="2s" repeatCount="indefinite" />
        </circle>
    </svg>
);

const SignalPulse = ({ color }: { color: string }) => (
    <svg className="w-16 h-12 opacity-60" viewBox="0 0 100 40">
        {[0, 20, 40, 60, 80].map((x, i) => (
            <rect key={i} x={x} y="20" width="12" height="2" fill={color}>
                {/* Fixed SVG animation error by replacing the non-existent 'delay' attribute with 'begin' */}
                <animate attributeName="height" values="2; 15; 2" dur="1s" begin={`${i * 0.2}s`} repeatCount="indefinite" />
                <animate attributeName="y" values="20; 12.5; 20" dur="1s" begin={`${i * 0.2}s`} repeatCount="indefinite" />
            </rect>
        ))}
    </svg>
);

const DashboardMetricCard = ({ title, value, subtext, icon: Icon, onClick, type }: any) => {
  const [displayValue, setDisplayValue] = useState("0");
  
  useEffect(() => {
    const numericValue = parseInt(value.replace(/,/g, ''));
    let start = 0;
    const duration = 1000;
    const increment = numericValue / (duration / 16);
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= numericValue) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(start).toLocaleString());
      }
    }, 16);
    return () => clearInterval(timer);
  }, [value]);

  return (
    <div 
      onClick={onClick}
      className="glass-panel rounded-2xl p-6 border border-slate-800 hover-elevate group cursor-pointer overflow-hidden relative min-h-[160px] shadow-[0_0_0_1px_rgba(255,255,255,0.02)]"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
      
      {/* Animated element moved to bottom-right (Issue 1) */}
      <div className="absolute bottom-2 right-4 flex items-center justify-center">
         {type === 'systems' && <MicroSparkline color="#22c55e" />}
         {type === 'tickets' && <MicroArc color="#ef4444" />}
         {type === 'technicians' && <SignalPulse color="#3b82f6" />}
         {type === 'ai' && <BrainPulse color="#f97316" />}
      </div>

      <div className="relative z-10 flex flex-col justify-between h-full">
        <div className="flex justify-between items-start">
            <div className="flex flex-col">
                <p className="text-slate-500 text-[9px] font-bold mb-1 uppercase tracking-[0.3em]">{title}</p>
                <h3 className="text-4xl font-bold mb-1 text-white tabular-nums group-hover:text-orange-500 transition-colors tracking-tighter">{displayValue}</h3>
            </div>
            <div className="p-3 rounded-xl bg-slate-800/50 text-orange-500 border border-slate-700 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(249,115,22,0.3)] transition-all">
                <Icon />
            </div>
        </div>
        <p className="text-xs text-slate-400 flex items-center gap-1 mt-4">
          <span className="text-green-400 font-bold">↑</span> {subtext}
        </p>
      </div>
    </div>
  );
};

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [modalType, setModalType] = useState<string | null>(null);
  const [timeline, setTimeline] = useState('Today');
  const [selectedAlert, setSelectedAlert] = useState<any>(null);
  const [dispatchState, setDispatchState] = useState<'idle' | 'loading' | 'done'>('idle');
  const [reviewView, setReviewView] = useState(false);
  const [signedProtocols, setSignedProtocols] = useState<number[]>([]);
  const [approvedAI, setApprovedAI] = useState<string[]>([]);
  const [batchStatus, setBatchStatus] = useState<'idle' | 'running' | 'done'>('idle');
  const [batchProgress, setBatchProgress] = useState(0);

  const openModal = (type: string) => {
    setModalType(type);
    document.body.classList.add('modal-open');
  };

  const closeModal = () => {
    setModalType(null);
    setDispatchState('idle');
    setReviewView(false);
    setBatchStatus('idle');
    document.body.classList.remove('modal-open');
  };

  const executeDispatch = () => {
    setDispatchState('loading');
    setTimeout(() => {
      setDispatchState('done');
    }, 1800);
  };

  const handleSignProtocol = (id: number) => {
    setSignedProtocols(prev => [...prev, id]);
  };

  const handleApproveAI = (id: string) => {
    setApprovedAI(prev => [...prev, id]);
  };

  const runBatchApprove = () => {
      setBatchStatus('running');
      setBatchProgress(0);
      const int = setInterval(() => {
        setBatchProgress(p => {
            if (p >= 100) {
                clearInterval(int);
                setBatchStatus('done');
                setApprovedAI(['QA-1', 'QA-2', 'QA-3', 'QA-4']);
                return 100;
            }
            return p + 10;
        });
      }, 150);
  };

  const alertData = [
    { type: 'Crit', msg: 'Failure Risk: Node Zeta-4', time: '2m ago', level: 'high', details: 'Critical voltage drop detected in secondary transformer circuit 0x44. Immediate intervention recommended to prevent cascade failure.' },
    { type: 'Warn', msg: 'High Thermal: Station Omega', time: '12m ago', level: 'mid', details: 'Internal component temperature exceeding nominal threshold by 14%. Fan RPM dropping below safety baseline.' },
    { type: 'Info', msg: 'AI Routing: 12 Work Orders', time: '25m ago', level: 'low', details: 'Optimization complete. 12 low-priority work orders have been rerouted to regional support technicians to improve response latency.' },
    { type: 'Crit', msg: 'SLA Risk: Ticket T-9088', time: '40m ago', level: 'high', details: 'Emergency response window closing in 12 minutes. Unit ID Marcus Thorne delayed by 0.4km due to local traffic pattern shifts.' },
  ];

  const aiQueue = [
    { id: 'QA-1', risk: '92%', target: 'Inverter B-4' },
    { id: 'QA-2', risk: '88%', target: 'Storage Hub 7' },
    { id: 'QA-3', risk: '84%', target: 'Node Delta-1' },
    { id: 'QA-4', risk: '76%', target: 'Station Sigma' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardMetricCard type="systems" title="Active Systems" value="18,504" subtext="12% Growth" icon={Icons.Dashboard} onClick={() => openModal('systems')} />
        <DashboardMetricCard type="tickets" title="Critical Tickets" value="42" subtext="8 SLA Risk" icon={Icons.Tickets} onClick={() => openModal('tickets-summary')} />
        <DashboardMetricCard type="technicians" title="Technicians" value="156" subtext="88% Utilized" icon={Icons.Technicians} onClick={() => openModal('technicians-summary')} />
        <DashboardMetricCard type="ai" title="AI Predictions" value="318" subtext="Prevents $12k" icon={Icons.AI} onClick={() => openModal('ai-predictions-summary')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-panel rounded-3xl p-8 border border-slate-800 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl pointer-events-none"></div>
          <div className="flex items-center justify-between mb-8 relative z-10">
            <div>
              <h4 className="text-lg font-bold text-white tracking-tight uppercase">Fleet Health // {timeline}</h4>
              <p className="text-[10px] text-slate-500 font-mono tracking-widest mt-1 uppercase">Node Cluster Sync Active</p>
            </div>
            <div className="flex gap-2 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
              {['Today', 'Week', 'Month'].map((t) => (
                <button 
                  key={t}
                  onClick={() => setTimeline(t)}
                  className={`px-4 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-widest transition-all ${timeline === t ? 'bg-orange-600 text-white shadow-lg shadow-orange-500/20' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          
          <div className="h-[350px] w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_DATA_SETS[timeline]} key={timeline}>
                <defs>
                  <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} fontStyle="italic" />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Area animationDuration={1000} type="monotone" dataKey="active" stroke={COLORS.primary} fillOpacity={1} fill="url(#colorActive)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6 border border-slate-800 flex flex-col h-full bg-slate-900/30 overflow-hidden relative">
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-[10px] font-bold text-white uppercase tracking-[0.3em]">Live Intelligence Feed</h4>
            <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse shadow-[0_0_10px_#f97316]"></div>
          </div>
          <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {alertData.map((alert, i) => (
              <div 
                key={i} 
                onClick={() => {setSelectedAlert(alert); openModal('alert-detail');}}
                className="group flex gap-4 p-4 rounded-xl bg-slate-800/40 border border-slate-700/50 hover:bg-slate-800 hover:border-orange-500/50 transition-all cursor-pointer relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className={`w-1 shrink-0 rounded-full ${alert.level === 'high' ? 'bg-orange-500' : alert.level === 'mid' ? 'bg-amber-500' : 'bg-slate-500'}`}></div>
                <div className="flex-1 relative">
                  <div className="flex justify-between items-start mb-1">
                    <span className={`text-[9px] font-bold uppercase tracking-widest ${alert.level === 'high' ? 'text-orange-500' : alert.level === 'mid' ? 'text-amber-500' : 'text-slate-500'}`}>{alert.type}</span>
                    <span className="text-[9px] text-slate-600 font-mono italic">{alert.time}</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-200 group-hover:text-white uppercase tracking-tight">{alert.msg}</p>
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => navigate('/tickets')} className="mt-6 w-full py-3 text-[10px] bg-slate-800 text-slate-400 hover:text-orange-500 font-bold uppercase tracking-widest transition-all rounded-xl border border-slate-700 hover:border-orange-500/30">
            Open Global Command
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { 
            id: 'action-critical',
            title: 'Critical Intervention', 
            text: '5 high-risk nodes requiring administrative protocol signatures.', 
            type: 'URGENT', 
            icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z' 
          },
          { 
            id: 'action-ai',
            title: 'AI Maintenance Queue', 
            text: '24 predictive work orders queued for regional dispatch approval.', 
            type: 'FLOW', 
            icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' 
          },
          { 
            id: 'action-sla',
            title: 'SLA Priority Shift', 
            text: 'Regional response variance detected in Sector Alpha-7 (Node Drift).', 
            type: 'TIME', 
            icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' 
          },
        ].map((tile, i) => (
          <div 
            key={tile.id} 
            onClick={() => openModal(tile.id)}
            className="p-6 rounded-2xl glass-panel border border-slate-800 hover:border-orange-500/40 transition-all cursor-pointer hover:shadow-2xl group relative overflow-hidden h-[180px] flex flex-col justify-between"
          >
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
               <svg className={`w-24 h-24 ${tile.type === 'URGENT' ? 'animate-pulse text-red-500' : tile.type === 'FLOW' ? 'animate-bounce text-orange-500' : 'animate-spin text-blue-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d={tile.icon} /></svg>
            </div>
            
            <div className="relative z-10">
               <h5 className="text-white font-bold mb-2 text-xs flex items-center gap-2 group-hover:text-orange-500 uppercase tracking-widest transition-colors">
                 <span className={`w-2 h-2 rounded-full ${tile.type === 'URGENT' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)] animate-pulse' : tile.type === 'FLOW' ? 'bg-orange-500' : 'bg-blue-500'}`}></span>
                 {tile.title}
               </h5>
               <p className="text-xs text-slate-500 leading-relaxed italic pr-12 group-hover:text-slate-400 transition-colors">"{tile.text}"</p>
            </div>
            
            <span className="text-[9px] font-mono text-orange-500 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-2">Access Portal Domain &rarr;</span>
          </div>
        ))}
      </div>

      {/* TOP 4 TILES MODALS (Issue 1) */}
      <DashboardModal isOpen={modalType === 'systems'} onClose={closeModal} title="Fleet Deployment Analytics" theme="nebula">
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
             <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 text-center">
               <p className="text-[9px] text-slate-500 uppercase font-bold mb-1">Global Uptime</p>
               <p className="text-2xl font-bold text-orange-500 tracking-tighter">99.98%</p>
             </div>
             <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 text-center">
               <p className="text-[9px] text-slate-500 uppercase font-bold mb-1">Efficiency Avg</p>
               <p className="text-2xl font-bold text-orange-500 tracking-tighter">91.4%</p>
             </div>
             <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 text-center">
               <p className="text-[9px] text-slate-500 uppercase font-bold mb-1">Capacity</p>
               <p className="text-2xl font-bold text-orange-500 tracking-tighter">4.2 GW</p>
             </div>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed italic border-l-2 border-orange-500 pl-4 py-1 font-mono">Real-time telemetry across 18,504 active solar nodes. Sector-wide synchronization complete.</p>
          <button onClick={closeModal} className="w-full py-4 bg-orange-600 text-white font-bold rounded-xl hover:bg-orange-500 transition-all uppercase tracking-[0.2em] text-[10px] shadow-lg shadow-orange-500/20">Authorize Global Sector Scan</button>
        </div>
      </DashboardModal>

      <DashboardModal isOpen={modalType === 'tickets-summary'} onClose={closeModal} title="Critical Ticket Pipeline" theme="stars">
        <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
                <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl">
                    <h6 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Priority Overflow</h6>
                    <p className="text-2xl font-bold text-white">42 Active</p>
                </div>
                <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl">
                    <h6 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">SLA Risk Index</h6>
                    <p className="text-2xl font-bold text-red-500">8 Critical</p>
                </div>
            </div>
            <p className="text-xs text-slate-400 font-mono italic border-l-2 border-red-500/30 pl-4">Queue density is 12% above nominal. Recommendation: Assign Level 3 technicians to Region Alpha-7 immediately.</p>
            <button onClick={() => navigate('/tickets')} className="w-full py-4 bg-slate-800 border border-slate-700 text-white font-bold rounded-xl hover:bg-slate-700 transition-all uppercase tracking-[0.1em] text-[10px]">Enter Ticket Command Center</button>
        </div>
      </DashboardModal>

      <DashboardModal isOpen={modalType === 'technicians-summary'} onClose={closeModal} title="Field Force Resource Map" theme="galaxy">
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-slate-900 border border-slate-800 p-6 rounded-3xl">
                <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Utilization Rate</p>
                    <p className="text-3xl font-bold text-blue-500">88.4%</p>
                </div>
                <div className="flex flex-col items-end">
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Deployable</p>
                    <p className="text-xl font-bold text-white">18 Units</p>
                </div>
            </div>
            <div className="space-y-4">
                <p className="text-xs text-slate-400">Current technician distribution is optimized for East Sector. North Sector requires proxy resource allocation for pending Node-7 repairs.</p>
            </div>
            <button onClick={() => navigate('/technicians')} className="w-full py-4 bg-orange-600 text-white font-bold rounded-xl uppercase tracking-widest text-[10px] shadow-lg shadow-orange-500/10">Manage Fleet Orchestration</button>
        </div>
      </DashboardModal>

      <DashboardModal isOpen={modalType === 'ai-predictions-summary'} onClose={closeModal} title="Predictive Maintenance Insights" theme="stars">
        <div className="space-y-6">
            <div className="p-6 bg-orange-500/10 border border-orange-500/20 rounded-3xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10"><Icons.AI /></div>
                <h5 className="text-orange-500 font-bold mb-4 uppercase tracking-widest text-sm">Cluster Risk Evaluation</h5>
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-full border-4 border-orange-500/30 flex items-center justify-center font-bold text-white text-lg">92%</div>
                    <p className="text-xs text-slate-300 italic">Confidence level across 318 predicted events for current operational window.</p>
                </div>
            </div>
            <button onClick={() => navigate('/ai-alerts')} className="w-full py-4 bg-slate-900 border border-slate-800 text-white font-bold rounded-xl uppercase tracking-widest text-[10px]">Access AI Risk Matrix</button>
        </div>
      </DashboardModal>

      {/* LIVE INTELLIGENCE MODAL (Issue 2) */}
      <DashboardModal isOpen={modalType === 'alert-detail'} onClose={closeModal} title={`Intelligence Report: ${selectedAlert?.type}`} theme="galaxy">
        <div className="space-y-6">
          <div className={`p-6 rounded-2xl relative overflow-hidden border ${selectedAlert?.level === 'high' ? 'bg-red-500/10 border-red-500/30' : 'bg-orange-500/10 border-orange-500/30'}`}>
            <div className="absolute top-0 right-0 p-4 opacity-5">
               <Icons.AI />
            </div>
            <h5 className={`font-bold mb-2 uppercase tracking-tight text-sm ${selectedAlert?.level === 'high' ? 'text-red-400' : 'text-orange-400'}`}>{selectedAlert?.msg}</h5>
            <p className="text-xs text-slate-300 leading-relaxed italic font-mono uppercase tracking-tighter">"{selectedAlert?.details}"</p>
          </div>
          
          {/* Review Metrics expanded view (Issue 2) */}
          {reviewView && (
              <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl animate-in fade-in slide-in-from-top-4 duration-500">
                  <h6 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Telemetric Variance Analysis</h6>
                  <div className="h-32 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={[{v:10},{v:40},{v:25},{v:60},{v:50},{v:90}]}>
                            <Line type="monotone" dataKey="v" stroke={COLORS.primary} strokeWidth={2} dot={false} />
                        </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-4 text-[9px] font-mono">
                      <div className="text-slate-500 uppercase">Input Variance: <span className="text-white">+12.4%</span></div>
                      <div className="text-slate-500 uppercase">Thermal Drift: <span className="text-white">0.08ms</span></div>
                  </div>
              </div>
          )}

          <div className="space-y-3">
             <h6 className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Authorized Execution Protocols</h6>
             <div className="flex gap-4">
                <button 
                  disabled={dispatchState !== 'idle'}
                  onClick={executeDispatch} 
                  className={`flex-1 py-4 font-bold rounded-xl text-[10px] uppercase tracking-widest transition-all shadow-lg flex items-center justify-center gap-2 ${dispatchState === 'done' ? 'bg-green-600 text-white' : 'bg-orange-600 text-white hover:bg-orange-500'}`}
                >
                  {dispatchState === 'idle' && 'EXECUTE DISPATCH'}
                  {dispatchState === 'loading' && <><span className="animate-spin w-3 h-3 border-2 border-white/30 border-t-white rounded-full"></span> TRANSMITTING...</>}
                  {dispatchState === 'done' && '✓ DISPATCH CONFIRMED'}
                </button>
                <button 
                  onClick={() => setReviewView(!reviewView)} 
                  className={`flex-1 py-4 ${reviewView ? 'bg-orange-500/20 text-orange-500 border-orange-500/50' : 'bg-slate-800 text-slate-300 border-slate-700'} font-bold rounded-xl text-[10px] uppercase tracking-widest border hover:text-white transition-all`}
                >
                  {reviewView ? 'CLOSE METRICS' : 'REVIEW METRICS'}
                </button>
             </div>
          </div>
        </div>
      </DashboardModal>

      {/* ACTION TILE MODALS (Issue 4 contextual) */}
      <DashboardModal isOpen={modalType === 'action-critical'} onClose={closeModal} title="Protocol Integrity: ADMIN AUTHORIZATION" theme="nebula">
        <div className="space-y-6">
           <div className="p-4 bg-red-900/10 border border-red-900/30 rounded-xl space-y-4">
             {[1,2,3].map(i => (
               <div key={i} className="flex justify-between items-center p-3 bg-slate-900/50 rounded-lg border border-slate-800 group hover:border-red-500/30 transition-all">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-red-400 uppercase tracking-tighter">NODE-ALPHA-{i}0{i}</span>
                    <span className="text-[9px] text-slate-500 font-mono">0x{i}F92 - Override Req</span>
                  </div>
                  <button 
                    onClick={() => handleSignProtocol(i)}
                    className={`px-4 py-2 text-[8px] font-bold rounded uppercase transition-all ${signedProtocols.includes(i) ? 'bg-green-600 text-white cursor-default shadow-[0_0_10px_rgba(34,197,94,0.4)]' : 'bg-red-600 text-white hover:bg-red-500'}`}
                  >
                    {signedProtocols.includes(i) ? 'PROTOCOL SEALED' : 'SIGN PROTOCOL'}
                  </button>
               </div>
             ))}
           </div>
           <p className="text-[10px] text-slate-500 italic uppercase tracking-widest text-center font-mono">All signatures are logged to the immutable ledger Zeta-9.</p>
        </div>
      </DashboardModal>

      <DashboardModal isOpen={modalType === 'action-ai'} onClose={closeModal} title="AI Prediction Approval Queue" theme="stars">
        <div className="space-y-4">
           {/* Batch Approve Visual (Issue 3) */}
           {batchStatus !== 'idle' && (
                <div className="p-4 bg-orange-500/10 border border-orange-500/30 rounded-2xl mb-4">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-[9px] font-bold uppercase tracking-widest text-orange-500">{batchStatus === 'running' ? 'PROCESSING BATCH...' : 'BATCH COMPLETE'}</span>
                        <span className="text-[10px] font-mono text-white">{batchProgress}%</span>
                    </div>
                    <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-orange-500 transition-all duration-300" style={{ width: `${batchProgress}%` }}></div>
                    </div>
                </div>
           )}

           <div className="grid grid-cols-2 gap-3">
             {aiQueue.map(item => (
               <div key={item.id} className={`p-4 bg-slate-900/80 border rounded-xl hover:border-orange-500/50 transition-all group relative overflow-hidden ${approvedAI.includes(item.id) ? 'border-green-500/40' : 'border-slate-800'}`}>
                  {approvedAI.includes(item.id) && <div className="absolute inset-0 bg-green-500/10 z-0"></div>}
                  <p className="text-[9px] text-slate-500 font-mono uppercase tracking-widest mb-1 relative z-10">{item.id}</p>
                  <p className="text-xs font-bold text-white mb-2 uppercase relative z-10">{item.target}</p>
                  <div className="flex justify-between items-center relative z-10">
                    <span className="text-[9px] text-orange-500 font-bold">RISK: {item.risk}</span>
                    <button 
                      onClick={() => handleApproveAI(item.id)}
                      className={`text-[8px] font-bold uppercase px-2 py-1 rounded transition-colors ${approvedAI.includes(item.id) ? 'text-green-500 border border-green-500/30 bg-green-500/5' : 'text-slate-400 group-hover:text-orange-500 underline'}`}
                    >
                      {approvedAI.includes(item.id) ? '✓ APPROVED' : 'APPROVE'}
                    </button>
                  </div>
               </div>
             ))}
           </div>
           <button 
                disabled={batchStatus !== 'idle'}
                onClick={runBatchApprove} 
                className={`w-full py-3 ${batchStatus === 'done' ? 'bg-green-600 text-white' : 'bg-slate-800 text-slate-300 hover:text-white'} font-bold rounded-xl text-[10px] uppercase tracking-widest border border-slate-700 transition-all`}
            >
                {batchStatus === 'idle' && 'Batch Approve Remaining (20)'}
                {batchStatus === 'running' && 'TRANSMITTING APPROVALS...'}
                {batchStatus === 'done' && '✓ ALL QUEUED ITEMS AUTHORIZED'}
            </button>
        </div>
      </DashboardModal>

      <DashboardModal isOpen={modalType === 'action-sla'} onClose={closeModal} title="Regional Drift Analysis: Alpha-7" theme="galaxy">
        <div className="space-y-6">
           <div className="h-40 bg-slate-900 rounded-xl border border-slate-800 relative overflow-hidden p-6 flex items-center justify-center">
              <svg className="w-full h-full opacity-20" viewBox="0 0 100 40">
                <path d="M0 20 Q 25 35, 50 15 T 100 25" fill="none" stroke="#3b82f6" strokeWidth="1" strokeDasharray="4" />
                <path d="M0 20 Q 25 10, 50 25 T 100 15" fill="none" stroke="#f97316" strokeWidth="2" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                 <p className="text-2xl font-bold text-orange-500 tracking-tighter uppercase font-mono">+14% DRIFT</p>
                 <p className="text-[9px] text-slate-500 uppercase tracking-[0.2em]">Regional Latency Variance</p>
              </div>
           </div>
           <div className="p-4 bg-orange-500/5 border border-orange-500/20 rounded-xl border-l-4 border-l-orange-500">
              <p className="text-xs text-slate-300 leading-relaxed italic uppercase font-mono tracking-tighter">Drift detected in Sector Alpha-7. Automated re-routing of 5 high-priority tickets to Unit Sarah Jenkins recommended.</p>
           </div>
           <button onClick={() => navigate('/technicians')} className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl text-[10px] uppercase tracking-widest hover:bg-blue-500 transition-all shadow-lg shadow-blue-500/20">Analyze Deployment Strategy</button>
        </div>
      </DashboardModal>
    </div>
  );
};

export default Dashboard;
