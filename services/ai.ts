/**
 * Purpose:
 * Management of AI Predictions and Directives.
 */
import { supabase } from '../lib/supabase';

export const aiService = {
  /**
   * Fetch all active predictions
   */
  async getPredictions() {
    if (!supabase) {
      console.warn("Supabase client not initialized.");
      return [];
    }

    const { data, error } = await supabase
      .from('ai_predictions')
      .select(`
        *,
        ai_directives (
          status,
          approved_at,
          approved_by
        )
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  /**
   * Authorize an AI-suggested directive
   */
  async authorizeDirective(predictionId: string, notes: string) {
    if (!supabase) throw new Error("Supabase client not initialized.");

    const { data: { user } } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from('ai_directives')
      .insert([{
        prediction_id: predictionId,
        approved_by: user?.id,
        status: 'AUTHORIZED',
        approved_at: new Date().toISOString(),
        notes
      }])
      .select();

    if (error) throw error;

    await supabase
      .from('ai_predictions')
      .update({ status: 'MONITORED' })
      .eq('id', predictionId);

    return data;
  },

  /**
   * Dismiss a prediction
   */
  async dismissPrediction(predictionId: string) {
    if (!supabase) throw new Error("Supabase client not initialized.");

    const { error } = await supabase
      .from('ai_predictions')
      .update({ status: 'DISMISSED' })
      .eq('id', predictionId);

    if (error) throw error;
  }
};
