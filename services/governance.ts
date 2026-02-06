/**
 * Purpose:
 * Service layer for the Governance Ledger.
 * 
 * Notes:
 * - All actions here are logged to the immutable governance_ledger table.
 * - Handles cases where the Supabase client might be uninitialized.
 */
import { supabase } from '../lib/supabase';

export interface GovernanceEntry {
  protocol_type: string;
  module: string;
  target_entity: string;
  metadata: any;
}

export const governanceService = {
  /**
   * Fetch paginated ledger entries with filtering
   */
  async getLedger(page = 1, pageSize = 8, searchTerm = '', module = 'All Modules') {
    if (!supabase) {
      console.warn("Supabase client not initialized.");
      return { data: [], count: 0 };
    }

    let query = supabase
      .from('governance_ledger')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range((page - 1) * pageSize, page * pageSize - 1);

    if (searchTerm) {
      query = query.or(`target_entity.ilike.%${searchTerm}%,protocol_type.ilike.%${searchTerm}%`);
    }

    if (module !== 'All Modules') {
      query = query.eq('module', module);
    }

    const { data, error, count } = await query;
    if (error) throw error;
    return { data, count };
  },

  /**
   * Log a new authority action to the ledger
   */
  async logAction(entry: GovernanceEntry) {
    if (!supabase) throw new Error("Supabase client not initialized.");

    const { data: { user } } = await supabase.auth.getUser();
    
    const { data, error } = await supabase
      .from('governance_ledger')
      .insert([{
        actor_id: user?.id,
        actor_role: user?.user_metadata?.role || 'super_admin',
        protocol_type: entry.protocol_type,
        module: entry.module,
        target_entity: entry.target_entity,
        metadata: entry.metadata,
        hash: btoa(Math.random().toString())
      }])
      .select();

    if (error) throw error;
    return data;
  },

  /**
   * Export compliance trace as CSV for auditors
   */
  async exportComplianceTrace(moduleFilter = 'All Modules') {
    if (!supabase) throw new Error("Supabase client not initialized.");

    let query = supabase
      .from('governance_ledger')
      .select('id, created_at, actor_id, actor_role, protocol_type, module, target_entity, metadata, hash');

    if (moduleFilter !== 'All Modules') {
      query = query.eq('module', moduleFilter);
    }

    const { data, error } = await query;
    if (error) throw error;

    const headers = ['ID', 'Timestamp', 'Actor', 'Protocol', 'Module', 'Target', 'Hash'];
    const rows = (data || []).map(log => [
      log.id,
      log.created_at,
      log.actor_id,
      log.protocol_type,
      log.module,
      log.target_entity,
      log.hash
    ]);

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.href = url;
    link.download = `suncube_governance_ledger_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }
};
