/**
 * PURPOSE: Ticket Management & Orchestration (Dispatch Hub).
 * RESPONSIBILITY: Central mission control for fleet work orders, AI dispatching, and SLA management.
 * 
 * RESPONSIVE STRATEGY:
 * - ≥1280px (XL): Dual-pane fixed layout. Table and Analysis panel coexist for maximum throughput.
 * - 1024px - 1279px (LG): Table-first layout. Analysis panel becomes a slide-in drawer to preserve table scanning.
 * - <1024px (MD/SM): Single-column stack. Prioritizes vertical readability over horizontal density.
 * - Table Progressive Collapse: Metadata (IDs, Node Refs) drops first, then Assigned Resource labels, 
 *   keeping the Entity and State visible at all times.
 */
import React, { useState, useMemo, useEffect } from 'react';
import { MOCK_TICKETS, MOCK_TECHNICIANS } from '../mockData';
import { TicketStatus, TicketPriority, TicketSource, Ticket } from '../types';
import { Icons, COLORS } from '../constants';

/**
 * AI Recommendation Generator
 * Frontend logic to simulate unique intelligence per ticket metadata.
 */
const getAIRecommendation = (ticket: Ticket) => {
  const hash = ticket.id.charCodeAt(ticket.id.length - 1);
  const techPool = MOCK_TECHNICIANS.filter(t => t.status !== 'OFFLINE');
  const recommendedTech = techPool[hash % techPool.length];
  
  let reasoning = "";
  if (ticket.priority === TicketPriority.CRITICAL) {
    reasoning = `High-priority node requires ${recommendedTech.skills[0]} expertise. Proximity to ${ticket.location} is optimal (under 4.2km).`;
  } else if (ticket.status === TicketStatus.OVERDUE) {
    reasoning = `Overdue status triggered automatic proxy shift to ${recommendedTech.name} to minimize SLA breach penalties.`;
  } else {
    reasoning = `Standard fleet optimization suggests ${recommendedTech.name} for current workload balancing in ${ticket.location}.`;
  }

  const confidence = 0.85 + (hash % 15) / 100;

  return {
    tech: recommendedTech,
    confidence: (confidence * 100).toFixed(1),
    reasoning
  };
};

/**
 * SKELETON LOADING STATE
 */
const TicketRowSkeleton = () => (
  <div className="mb-4 p-6 rounded-2xl bg-slate-900/20 border border-slate-800/50 flex gap-4 animate-pulse">
    <div className="w-1 h-8 bg-slate-800 rounded-full" />
    <div className="flex-1 space-y-2">
      <div className="h-4 bg-slate-800 rounded w-1/4" />
      <div className="h-3 bg-slate-800/50 rounded w-1/2" />
    </div>
    <div className="hidden lg:block w-24 h-6 bg-slate-800 rounded-lg" />
    <div className="hidden sm:block w-32 h-6 bg-slate-800 rounded-lg" />
  </div>
);

const EscalationModal = ({ isOpen, onClose, onConfirm }: any) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/95 backdrop-blur-2xl" onClick={onClose}></div>
      <div className="relative glass-panel rounded-3xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200 border border-red-500/50 shadow-2xl">
        <div className="p-6 bg-red-950/20 border-b border-red-900/30 flex justify-between items-center">
          <h3 className="text-[10px] font-bold text-red-500 uppercase tracking-[0.3em] font-mono">Escalation Override</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white">&times;</button>
        </div>
        <div className="p-8 space-y-6 bg-slate-950">
          <div className="flex items-center gap-4 p-4 bg-red-500/10 rounded-2xl border border-red-500/20">
            <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center text-white shrink-0"><Icons.Alert /></div>
            <p className="text-[10px] text-red-400 font-bold uppercase tracking-tighter leading-tight">Authorized signature required for Level 3 Priority Shift.</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => onConfirm(TicketPriority.HIGH)} className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-[9px] font-bold text-slate-400 hover:text-white hover:border-orange-500/50 transition-all uppercase">High</button>
            <button onClick={() => onConfirm(TicketPriority.CRITICAL)} className="p-3 bg-red-600 text-white rounded-xl text-[9px] font-bold hover:bg-red-500 transition-all uppercase shadow-lg shadow-red-500/20">Critical</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const TechPickerModal = ({ isOpen, onClose, onSelect }: any) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" onClick={onClose}></div>
      <div className="relative glass-panel rounded-3xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-300 border border-orange-500/30 shadow-2xl">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/80">
          <h3 className="text-[10px] font-bold text-orange-500 uppercase tracking-[0.3em] font-mono">Resource Allocation Grid</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white text-2xl">&times;</button>
        </div>
        <div className="p-6 bg-[#020617] space-y-3 max-h-[60vh] overflow-y-auto custom-scrollbar">
           {MOCK_TECHNICIANS.map(tech => (
             <div 
               key={tech.id} 
               onClick={() => { onSelect(tech); onClose(); }}
               className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-4 group ${tech.status === 'OFFLINE' ? 'opacity-40 grayscale pointer-events-none bg-slate-950 border-slate-900' : 'bg-slate-900/50 border-slate-800 hover:border-orange-500'}`}
             >
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-800 border border-slate-700 shrink-0">
                   <img src={`https://picsum.photos/seed/${tech.id}/48`} alt="" />
                </div>
                <div className="flex-1 min-w-0">
                   <p className="text-xs font-bold text-white group-hover:text-orange-500 transition-colors uppercase tracking-tight truncate">{tech.name}</p>
                   <p className="text-[9px] text-slate-500 font-mono uppercase tracking-tighter truncate">{tech.region} // {tech.status.replace('_', ' ')}</p>
                </div>
                <div className="text-right shrink-0">
                   <p className="text-[10px] font-bold text-orange-500">{tech.rating}★</p>
                </div>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
};

const CreateTicketModal = ({ isOpen, onClose, onCreate }: any) => {
  const [formData, setFormData] = useState({
    customer: '',
    subject: '',
    priority: TicketPriority.MEDIUM,
    description: '',
    location: ''
  });

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!formData.customer || !formData.subject) return alert("MISSING PROTOCOL PARAMETERS");
    const newTicket: Ticket = {
      id: `T-${Math.floor(1000 + Math.random() * 9000)}`,
      customerId: `C-${Math.floor(100 + Math.random() * 900)}`,
      customerName: formData.customer,
      subject: formData.subject,
      status: TicketStatus.OPEN,
      priority: formData.priority,
      source: TicketSource.MANUAL_ADMIN,
      createdAt: new Date().toISOString(),
      slaDeadline: new Date(Date.now() + 86400000).toISOString(),
      location: formData.location || 'Unknown Sector',
      description: formData.description
    };
    onCreate(newTicket);
    setFormData({ customer: '', subject: '', priority: TicketPriority.MEDIUM, description: '', location: '' });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" onClick={onClose}></div>
      <div className="relative glass-panel rounded-3xl w-full max-w-lg overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-300 border border-orange-500/30 shadow-2xl">
        <div className="p-6 md:p-8 border-b border-slate-800 flex justify-between items-center bg-slate-900/80">
          <div className="flex flex-col">
            <h3 className="text-[10px] font-bold text-orange-500 uppercase tracking-[0.4em] font-mono">Authority Protocol // Initial Entry</h3>
            <p className="text-[9px] text-slate-500 font-mono uppercase mt-1">Node: Zeta-9 / Admin Authority S-001</p>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white text-2xl">&times;</button>
        </div>
        <div className="p-6 md:p-10 bg-[#020617] space-y-6 max-h-[80vh] overflow-y-auto custom-scrollbar">
           <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="space-y-1.5">
                    <label className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Target Entity Name</label>
                    <input 
                      value={formData.customer} 
                      onChange={e => setFormData({...formData, customer: e.target.value})}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:ring-1 ring-orange-500 uppercase tracking-tighter" 
                      placeholder="e.g. ASTRA DYNAMICS"
                    />
                 </div>
                 <div className="space-y-1.5">
                    <label className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Severity Classification</label>
                    <select 
                      value={formData.priority}
                      onChange={e => setFormData({...formData, priority: e.target.value as TicketPriority})}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 outline-none focus:ring-1 ring-orange-500"
                    >
                       <option value={TicketPriority.LOW}>Level 1 - Low Impact</option>
                       <option value={TicketPriority.MEDIUM}>Level 2 - Standard</option>
                       <option value={TicketPriority.HIGH}>Level 3 - High Risk</option>
                       <option value={TicketPriority.CRITICAL}>Level 4 - Failure Event</option>
                    </select>
                 </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Protocol Subject / Node</label>
                <input 
                  value={formData.subject}
                  onChange={e => setFormData({...formData, subject: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:ring-1 ring-orange-500 uppercase tracking-tighter" 
                  placeholder="IDENTIFY ASSET MALFUNCTION..."
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Sector / Location Coordinate</label>
                <input 
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:ring-1 ring-orange-500 uppercase tracking-tighter" 
                  placeholder="e.g. SECTOR ALPHA-7"
                />
              </div>
              <div className="space-y-1.5">
                 <label className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Event Narrative Description</label>
                 <textarea 
                   rows={3} 
                   value={formData.description}
                   onChange={e => setFormData({...formData, description: e.target.value})}
                   className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 outline-none focus:ring-1 ring-orange-500 font-mono italic uppercase tracking-tighter" 
                   placeholder="ENTER MISSION PARAMETERS..."
                 ></textarea>
              </div>
           </div>
           <button 
             onClick={handleSubmit}
             className="w-full py-4 bg-orange-600 text-white font-bold rounded-xl text-[10px] uppercase tracking-[0.3em] shadow-lg shadow-orange-500/20 hover:bg-orange-500 hover:shadow-orange-500/40 transition-all"
           >
             Seal & Dispatch Protocol
           </button>
        </div>
      </div>
    </div>
  );
};

const StatusBadge = ({ status }: { status: TicketStatus }) => {
  const styles: any = {
    [TicketStatus.OPEN]: 'text-sky-400 bg-sky-500/5 border-sky-500/10',
    [TicketStatus.IN_PROGRESS]: 'text-orange-400 bg-orange-500/5 border-orange-500/10',
    [TicketStatus.PENDING_ASSIGNMENT]: 'text-slate-500 bg-slate-800/20 border-slate-800',
    [TicketStatus.ESCALATED]: 'text-red-400 bg-red-500/5 border-red-500/30',
    [TicketStatus.RESOLVED]: 'text-green-400 bg-green-500/5 border-green-500/10',
    [TicketStatus.OVERDUE]: 'text-rose-400 bg-rose-500/5 border-rose-500/20',
  };
  return (
    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[8px] font-bold border uppercase tracking-widest transition-all whitespace-nowrap ${styles[status]}`}>
      <span className={`w-1 h-1 rounded-full bg-current ${status === TicketStatus.ESCALATED ? 'animate-ping' : ''}`} />
      {status.replace('_', ' ')}
    </div>
  );
};

const PriorityIndicator = ({ priority }: { priority: TicketPriority }) => {
  const colors: any = {
    [TicketPriority.LOW]: 'bg-slate-700',
    [TicketPriority.MEDIUM]: 'bg-yellow-500/50',
    [TicketPriority.HIGH]: 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.4)]',
    [TicketPriority.CRITICAL]: 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]',
  };
  const isHigh = priority === TicketPriority.HIGH || priority === TicketPriority.CRITICAL;
  return (
    <div className="relative h-10 w-1 flex justify-center items-center">
      <div className={`w-full h-full rounded-full transition-all duration-500 ${colors[priority]} ${isHigh ? 'animate-pulse' : ''}`} />
    </div>
  );
};

const TicketCommandCenter: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>(MOCK_TICKETS);
  const [selectedTicketId, setSelectedTicketId] = useState(MOCK_TICKETS[0].id);
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // Responsive UI state for the Protocol Panel Drawer (LG breakpoint behavior)
  const [isAnalysisDrawerOpen, setIsAnalysisDrawerOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const activeTicket = useMemo(() => 
    tickets.find(t => t.id === selectedTicketId) || tickets[0]
  , [tickets, selectedTicketId]);

  const filteredTickets = tickets.filter(t => 
    t.customerName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const recommendation = useMemo(() => getAIRecommendation(activeTicket), [activeTicket]);

  const updateTicket = (id: string, updates: Partial<Ticket>) => {
    setTickets(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const handleCreateTicket = (newTicket: Ticket) => {
    setTickets(prev => [newTicket, ...prev]);
    setSelectedTicketId(newTicket.id);
  };

  const handleSealAI = () => {
    updateTicket(activeTicket.id, {
      assignedTechId: recommendation.tech.id,
      assignedTechName: recommendation.tech.name,
      status: TicketStatus.IN_PROGRESS,
      source: TicketSource.AI_PREDICTIVE
    });
    showToast(`AI DIRECTIVE SEALED: ${recommendation.tech.name.toUpperCase()} DISPATCHED`);
  };

  const handleConfirmEscalation = (newPriority: TicketPriority) => {
    updateTicket(activeTicket.id, {
      priority: newPriority,
      status: TicketStatus.ESCALATED
    });
    setModalOpen(null);
    showToast(`SLA OVERRIDE: ${activeTicket.id} ESCALATED TO ${newPriority}`);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const getLifecycleStage = (ticket: Ticket) => {
    if (ticket.status === TicketStatus.RESOLVED) return 4;
    if (ticket.assignedTechName && ticket.status === TicketStatus.IN_PROGRESS) return 3;
    if (ticket.assignedTechName) return 2;
    return 1;
  };

  const currentStage = getLifecycleStage(activeTicket);

  // Intersection: Clicking a row on LG breakpoint (Drawer mode) must open the drawer
  const handleRowClick = (id: string) => {
    setSelectedTicketId(id);
    setIsAnalysisDrawerOpen(true);
  };

  return (
    <div className="h-full flex flex-col gap-6 lg:gap-8 animate-in slide-in-from-right duration-700 overflow-hidden">
      {toastMessage && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[600] px-6 py-3 bg-slate-900 border border-orange-500/50 rounded-2xl shadow-2xl animate-in fade-in slide-in-from-top-4 duration-300">
          <p className="text-[10px] font-bold text-orange-500 uppercase tracking-[0.2em] font-mono whitespace-nowrap">{toastMessage}</p>
        </div>
      )}

      {/* Header Controls - RESPONSIVE STACKING */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 shrink-0">
        <div className="flex flex-col">
          <h3 className="text-2xl lg:text-3xl font-extrabold tracking-tighter text-white uppercase leading-tight">Mission Control // Dispatch Hub</h3>
          <p className="hidden sm:block text-slate-500 font-mono text-[10px] uppercase tracking-widest mt-1">Active Queue Trace: {tickets.length} Events // Global Stability: 99.98%</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
           <div className="relative group flex-1 md:flex-none">
             <input 
               type="text" 
               placeholder="SEARCH REGISTRY..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="bg-slate-900/40 border border-slate-800 rounded-2xl px-12 py-3 lg:py-4 text-[10px] outline-none focus:ring-1 ring-orange-500 focus:border-orange-500 transition-all w-full md:w-64 lg:w-80 font-mono uppercase tracking-widest text-slate-300 shadow-inner"
             />
             <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-orange-500 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
             </div>
           </div>
           <button onClick={() => setModalOpen('create')} className="px-6 lg:px-8 py-3 lg:py-4 bg-orange-600 text-white rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-orange-500 transition-all hover:shadow-[0_0_20px_rgba(249,115,22,0.4)] whitespace-nowrap">
             Raise Authority Protocol
           </button>
        </div>
      </div>

      <div className="flex flex-1 gap-8 min-h-0 relative">
        {/* Main Ticket Queue - RESPONSIVE PROGRESSIVE COLLAPSE */}
        <div className="flex-1 flex flex-col min-h-0 min-w-0">
          {/* Table Header - Metadata hidden on smaller screens */}
          <div className="grid grid-cols-12 gap-4 px-6 lg:px-10 py-4 bg-transparent text-[9px] font-bold uppercase tracking-[0.4em] text-slate-600 sticky top-0 z-20">
            <div className="col-span-1 text-center">LEV</div>
            <div className="hidden sm:block col-span-1">ID</div>
            <div className="col-span-7 sm:col-span-6 lg:col-span-5">Operational Target</div>
            <div className="col-span-3 lg:col-span-2">State</div>
            <div className="hidden lg:block col-span-3">Assigned Resource</div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar px-1 lg:px-2 pb-10 space-y-3">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => <TicketRowSkeleton key={i} />)
            ) : filteredTickets.length > 0 ? filteredTickets.map((ticket) => (
              <div 
                key={ticket.id}
                onClick={() => handleRowClick(ticket.id)}
                className={`
                  grid grid-cols-12 gap-3 lg:gap-4 px-4 lg:px-8 py-4 lg:py-6 items-center cursor-pointer transition-all duration-300 rounded-2xl border relative group
                  ${selectedTicketId === ticket.id 
                    ? 'bg-gradient-to-r from-orange-500/10 via-orange-500/[0.02] to-transparent border-orange-500/40 shadow-[0_8px_32px_rgba(249,115,22,0.08)] ring-1 ring-orange-500/20' 
                    : 'bg-slate-900/30 border-slate-800/50 hover:bg-slate-800/40 hover:border-slate-700 hover:-translate-y-0.5'}
                `}
              >
                {selectedTicketId === ticket.id && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-orange-500 rounded-r-full shadow-[0_0_15px_rgba(249,115,22,0.6)]" />
                )}

                <div className="col-span-1 flex justify-center shrink-0">
                  <PriorityIndicator priority={ticket.priority} />
                </div>

                <div className="hidden sm:block col-span-1 text-[9px] font-mono text-slate-600 group-hover:text-slate-400 transition-colors uppercase tracking-widest truncate">{ticket.id.split('-')[1]}</div>

                <div className="col-span-7 sm:col-span-6 lg:col-span-5 flex flex-col justify-center min-w-0 pr-4">
                  <p className="text-[12px] lg:text-[13px] font-bold text-slate-100 uppercase tracking-tight group-hover:text-orange-400 transition-colors truncate">{ticket.customerName}</p>
                  <p className="text-[10px] lg:text-[11px] text-slate-400 font-medium uppercase tracking-tighter truncate mt-1 group-hover:text-slate-200">{ticket.subject}</p>
                  <p className="hidden sm:block text-[8px] text-slate-600 font-mono italic uppercase tracking-tighter mt-1 opacity-70 truncate">{ticket.location}</p>
                </div>

                <div className="col-span-3 lg:col-span-2">
                  <StatusBadge status={ticket.status} />
                </div>

                {/* Resource Info hidden/integrated depending on space */}
                <div className="hidden lg:flex col-span-3 items-center gap-4">
                   <div className={`w-9 h-9 rounded-xl bg-slate-800 border flex items-center justify-center transition-all overflow-hidden shadow-inner shrink-0 ${selectedTicketId === ticket.id ? 'border-orange-500/40' : 'border-slate-700'}`}>
                     {ticket.assignedTechName ? (
                       <img src={`https://picsum.photos/seed/${ticket.assignedTechId}/36`} alt="" className="transition-transform duration-500 group-hover:scale-110" />
                     ) : (
                       <span className="text-[10px] text-slate-700 font-bold">?</span>
                     )}
                   </div>
                   <div className="flex flex-col min-w-0 overflow-hidden">
                     <p className={`text-[10px] font-bold tracking-widest uppercase truncate ${ticket.assignedTechName ? 'text-slate-300' : 'text-slate-600'}`}>{ticket.assignedTechName || 'AWAITING'}</p>
                     {ticket.assignedTechName && <p className="text-[7px] text-slate-500 uppercase font-mono mt-0.5 truncate">Deployment Ready</p>}
                   </div>
                </div>
              </div>
            )) : (
              <div className="flex flex-col items-center justify-center py-24 opacity-30 animate-in fade-in zoom-in-95 duration-700">
                <div className="w-16 h-16 lg:w-20 lg:h-20 mb-6 text-slate-700">
                   <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                </div>
                <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-slate-500 text-center">Immutable Ledger Empty</p>
              </div>
            )}
          </div>
        </div>

        {/* SIDE PANEL / DRAWER ADAPTIVE BEHAVIOR */}
        <div className={`
          fixed xl:static top-0 right-0 h-full xl:h-auto 
          z-[100] xl:z-auto
          w-[320px] sm:w-[400px] 2xl:w-[440px] 
          glass-panel xl:bg-slate-950/40 border-l xl:border border-slate-800 
          p-6 lg:p-8 flex flex-col transition-transform duration-300 shadow-2xl
          ${isAnalysisDrawerOpen ? 'translate-x-0' : 'translate-x-full xl:translate-x-0'}
        `}>
           {/* Drawer Close Button for Smaller Screens */}
           <button 
             onClick={() => setIsAnalysisDrawerOpen(false)}
             className="xl:hidden absolute left-[-48px] top-6 w-12 h-12 bg-slate-900 border border-slate-800 rounded-l-2xl flex items-center justify-center text-slate-500 hover:text-white shadow-xl"
           >
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
           </button>

           <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col">
             <div className="mb-8">
               <div className="flex justify-between items-start mb-6">
                  <div className="flex flex-col">
                    <p className="text-[10px] font-bold text-orange-500 uppercase tracking-[0.4em] mb-1">Protocol Analysis</p>
                    <h4 className="text-2xl lg:text-3xl font-black tracking-tighter text-white uppercase italic leading-none">{activeTicket.id}</h4>
                  </div>
                  <div className="hidden sm:flex flex-col items-end">
                     <span className="text-[9px] text-slate-600 font-mono uppercase">Sync Index: 0x{activeTicket.id.split('-')[1]}F9</span>
                     <span className="text-[10px] text-slate-400 font-bold uppercase mt-1 tracking-widest">{activeTicket.source.replace('_', ' ')}</span>
                  </div>
               </div>
               
               <div className="flex flex-wrap gap-3 mb-6">
                  <StatusBadge status={activeTicket.status} />
                  <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold border uppercase tracking-widest transition-all ${activeTicket.priority === TicketPriority.CRITICAL ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-slate-800/40 text-slate-400 border-slate-700'}`}>
                    SLA: {activeTicket.priority === TicketPriority.CRITICAL ? '0h 42m' : '14h 22m'}
                  </span>
               </div>
               
               <div className="p-4 lg:p-6 bg-slate-900/60 border border-slate-800/50 rounded-2xl lg:rounded-3xl mb-8 shadow-inner">
                  <p className="text-[10px] text-slate-600 uppercase font-bold mb-3 tracking-widest flex items-center gap-2">
                    <span className="w-1 h-1 bg-slate-600 rounded-full" />
                    Incident Narrative
                  </p>
                  <p className="text-[11px] text-slate-300 leading-relaxed italic uppercase tracking-tighter">"{activeTicket.description}"</p>
               </div>

               {/* Asset Lifecycle - Adaptive spacing */}
               <div className="space-y-6 mb-8">
                  <div>
                     <div className="flex justify-between items-center mb-4">
                       <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Asset Lifecycle State</p>
                       <span className="text-[9px] font-mono text-orange-500 uppercase tracking-widest">{['', 'DETECTION', 'ALLOCATION', 'DEPLOYMENT', 'FINAL REVIEW'][currentStage]}</span>
                     </div>
                     <div className="flex gap-2 h-1.5">
                        {[1,2,3,4].map(step => (
                          <div 
                            key={step} 
                            className={`flex-1 rounded-full transition-all duration-1000 ${step <= currentStage ? 'bg-orange-500 shadow-[0_0_12px_rgba(249,115,22,0.4)]' : 'bg-slate-800'}`}
                          ></div>
                        ))}
                     </div>
                     <div className="flex justify-between mt-3 text-[7px] text-slate-700 font-bold uppercase tracking-[0.2em]">
                        <span className={currentStage >= 1 ? 'text-slate-400' : ''}>Detected</span>
                        <span className={currentStage >= 2 ? 'text-slate-400' : ''}>Assigned</span>
                        <span className={currentStage >= 3 ? 'text-slate-400' : ''}>Execution</span>
                        <span className={currentStage >= 4 ? 'text-slate-400' : ''}>Review</span>
                     </div>
                  </div>

                  <div className="p-5 lg:p-6 rounded-3xl bg-orange-500/5 border border-orange-500/20 relative overflow-hidden group hover:border-orange-500/40 transition-all duration-300">
                    <div className="flex justify-between items-center mb-4">
                      <p className="text-[10px] font-bold text-orange-500 uppercase tracking-[0.3em]">AI Predictive Logic</p>
                      <span className="text-[11px] font-mono font-bold text-white tabular-nums">{recommendation.confidence}%</span>
                    </div>
                    <p className="text-[10px] text-orange-100/70 leading-relaxed mb-6 italic uppercase tracking-tighter">
                      Suggested Dispatch: <span className="text-white font-bold">{recommendation.tech.name}</span>.
                      Reasoning: {recommendation.reasoning}
                    </p>
                    
                    {activeTicket.status !== TicketStatus.IN_PROGRESS && activeTicket.status !== TicketStatus.RESOLVED ? (
                      <button 
                        onClick={handleSealAI}
                        className="w-full py-4 bg-orange-600 text-white font-bold rounded-2xl text-[10px] uppercase tracking-[0.2em] hover:bg-orange-500 transition-all shadow-lg shadow-orange-500/20 active:scale-[0.98]"
                      >
                        Seal AI Recommendation
                      </button>
                    ) : (
                      <div className="w-full py-4 bg-green-600/20 text-green-500 text-center font-bold rounded-2xl text-[9px] uppercase tracking-widest border border-green-500/30">
                        ✓ AI Directive Locked
                      </div>
                    )}
                  </div>
               </div>
             </div>

             <div className="mt-auto pt-6 border-t border-slate-900 grid grid-cols-2 gap-3 lg:gap-4 shrink-0 pb-2">
                <button 
                  onClick={() => setModalOpen('picker')}
                  className="py-3 lg:py-4 bg-slate-900 text-slate-400 rounded-2xl text-[9px] font-bold uppercase tracking-widest hover:bg-slate-800 transition-all border border-slate-800 hover:text-white"
                >
                  Dispatch
                </button>
                <button 
                  onClick={() => setModalOpen('escalate')}
                  className="py-3 lg:py-4 border border-red-500/30 text-red-500 rounded-2xl text-[9px] font-bold uppercase tracking-widest hover:bg-red-500/10 transition-all active:scale-[0.98]"
                >
                  Escalate
                </button>
             </div>
           </div>
        </div>
      </div>

      {/* Modals - All set to z-index higher than drawer */}
      <CreateTicketModal 
        isOpen={modalOpen === 'create'} 
        onClose={() => setModalOpen(null)} 
        onCreate={handleCreateTicket}
      />
      <TechPickerModal 
        isOpen={modalOpen === 'picker'} 
        onClose={() => setModalOpen(null)} 
        onSelect={(tech: any) => {
          updateTicket(activeTicket.id, { 
            assignedTechId: tech.id, 
            assignedTechName: tech.name,
            status: TicketStatus.IN_PROGRESS
          });
          showToast(`DISPATCHED: ${tech.name.toUpperCase()} TO ${activeTicket.id}`);
        }} 
      />
      <EscalationModal 
        isOpen={modalOpen === 'escalate'} 
        onClose={() => setModalOpen(null)}
        onConfirm={handleConfirmEscalation}
      />
    </div>
  );
};

export default TicketCommandCenter;
