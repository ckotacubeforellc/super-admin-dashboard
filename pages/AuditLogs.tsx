/**
 * AuditLogs.tsx
 * 
 * CHANGES:
 * - Real Backend Integration: Switched from MOCK_LOGS to live Supabase governanceService.
 * - RLS Awareness: Handling potential access errors for non-admin users.
 * - Dynamic Actions: Export now pulls directly from the database ledger.
 */
import React, { useState, useMemo, useEffect } from 'react';
import { governanceService } from '../services/governance';

const AuditLogs: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [count, setCount] = useState(0);
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [moduleFilter, setModuleFilter] = useState('All Modules');
  const [isExporting, setIsExporting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Fetch from Supabase on state change
  useEffect(() => {
    const fetchLogs = async () => {
      setIsLoading(true);
      try {
        const { data, count } = await governanceService.getLedger(currentPage, itemsPerPage, searchTerm, moduleFilter);
        setLogs(data || []);
        setCount(count || 0);
      } catch (err) {
        console.error("Authority Fetch Error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLogs();
  }, [currentPage, searchTerm, moduleFilter]);

  const totalPages = Math.ceil(count / itemsPerPage);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await governanceService.exportComplianceTrace(moduleFilter);
    } catch (err) {
      console.error("Export Protocol Failure:", err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadTrace = (log: any) => {
    const blob = new Blob([JSON.stringify(log, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `signed_trace_${log.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getSeverityColor = (action: string) => {
    if (action.includes('EMERGENCY') || action.includes('HALT')) return 'bg-red-500';
    if (action.includes('OVERRIDE')) return 'bg-orange-500';
    return 'bg-blue-500';
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-7xl mx-auto flex flex-col h-full overflow-hidden">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 shrink-0">
        <div>
          <h3 className="text-3xl font-extrabold tracking-tight uppercase tracking-tighter text-white">Governance Ledger</h3>
          <p className="text-slate-500 font-mono text-[10px] uppercase tracking-widest mt-1">Immutable Authority Ledger // Integrity: Live Verification</p>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <button 
            onClick={handleExport}
            disabled={isExporting}
            className={`flex-1 md:flex-none px-6 py-3 bg-slate-900 border border-slate-800 rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-xl hover:border-orange-500/50 ${isExporting ? 'text-orange-500 border-orange-500' : 'text-slate-400 hover:text-white'}`}
          >
            {isExporting ? "SEALING REPORT..." : "Export Compliance Trace"}
          </button>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-4 md:p-6 border border-slate-800 flex flex-col md:flex-row gap-4 items-center shrink-0">
        <input 
          type="text" 
          placeholder="SEARCH IMMUTABLE LEDGER..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-12 py-3 text-[10px] font-mono outline-none focus:ring-1 ring-orange-500 uppercase tracking-widest text-slate-300 placeholder:text-slate-700"
        />
        <select 
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          className="w-full md:w-auto bg-slate-950 border border-slate-800 rounded-xl px-6 py-3 text-[10px] font-bold uppercase outline-none focus:ring-1 ring-orange-500 text-slate-400 cursor-pointer text-center"
        >
          <option>All Modules</option>
          <option value="TICKET_COMMAND">Ticket Command</option>
          <option value="GLOBAL_CONTROL">Global Control</option>
          <option value="PREDICTIVE_ENGINE">Predictive Engine</option>
        </select>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col min-h-0">
        <div className="overflow-y-auto flex-1 custom-scrollbar space-y-3 pr-2">
          {isLoading ? (
            <div className="flex justify-center items-center py-20">
               <div className="animate-spin h-8 w-8 border-4 border-orange-500 border-t-transparent rounded-full" />
            </div>
          ) : logs.length > 0 ? (
            logs.map((log, i) => (
              <div 
                key={log.id} 
                onClick={() => setSelectedLog(log)}
                className="group relative glass-panel rounded-2xl border border-slate-800/50 hover:border-orange-500/30 transition-all cursor-pointer flex flex-col md:flex-row items-stretch md:items-center p-4 md:p-0 overflow-hidden"
              >
                <div className={`hidden md:block w-1 h-full shrink-0 ${getSeverityColor(log.protocol_type)} absolute left-0 top-0 bottom-0`} />
                <div className="md:w-56 px-8 py-5 shrink-0">
                  <p className="text-[10px] font-mono text-slate-600 uppercase tracking-widest">{new Date(log.created_at).toLocaleString()}</p>
                  <p className="text-[9px] text-slate-700 font-mono mt-0.5 truncate">{log.hash}</p>
                </div>
                <div className="flex-1 px-8 py-5 min-w-0">
                  <p className="text-sm font-bold text-slate-200 group-hover:text-orange-500 transition-colors uppercase truncate">{log.actor_id || 'SYSTEM'}</p>
                </div>
                <div className="md:w-64 px-8 py-5 shrink-0">
                   <div className="inline-block px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                     {log.protocol_type}
                   </div>
                </div>
                <div className="flex-[2] px-8 py-5 min-w-0 md:border-l border-slate-800/30">
                   <p className="text-xs text-slate-500 group-hover:text-slate-300 italic truncate">Target: {log.target_entity}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center py-20 opacity-20">No matching authority records.</p>
          )}
        </div>

        <div className="p-6 border-t border-slate-800/50 flex justify-between items-center gap-4 shrink-0 mt-4 rounded-b-3xl">
          <p className="text-[10px] font-bold text-slate-600 uppercase">Page {currentPage} of {totalPages || 1}</p>
          <div className="flex gap-4">
            <button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)} className="px-6 py-2 bg-slate-900 border border-slate-800 rounded-xl text-[9px] font-bold text-slate-500 disabled:opacity-20 uppercase tracking-widest">Prev</button>
            <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(prev => prev + 1)} className="px-6 py-2 bg-slate-900 border border-slate-800 rounded-xl text-[9px] font-bold text-slate-500 disabled:opacity-20 uppercase tracking-widest">Next</button>
          </div>
        </div>
      </div>

      {selectedLog && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/95 backdrop-blur-xl" onClick={() => setSelectedLog(null)}></div>
          <div className="relative glass-panel rounded-3xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-300 border border-orange-500/30 shadow-2xl">
            <div className="p-8 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
              <h3 className="text-xl font-bold text-white uppercase italic tracking-tighter">Trace Protocol // {selectedLog.id.slice(0,8)}</h3>
              <button onClick={() => setSelectedLog(null)} className="text-slate-500 hover:text-white text-3xl">&times;</button>
            </div>
            <div className="p-10 space-y-8 bg-[#020617]">
               <div className="p-8 bg-slate-950 border border-slate-900 rounded-3xl">
                  <p className="text-slate-600 uppercase tracking-widest mb-4 text-[9px] font-bold">Protocol Authority Metadata</p>
                  <pre className="text-slate-300 font-mono text-[10px] overflow-x-auto">
                    {JSON.stringify(selectedLog.metadata, null, 2)}
                  </pre>
               </div>
               <button onClick={() => handleDownloadTrace(selectedLog)} className="w-full py-4 bg-orange-600 text-white font-bold rounded-2xl text-[10px] uppercase tracking-widest">Download Signed Chain Record</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLogs;
