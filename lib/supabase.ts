import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL as string;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY as string;

// Offline-first: missing env vars must never crash the camera and voice screens.
export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } })
  : null;

export type Checkpoint = {
  id: string;
  code: string;
  name_en: string;
  name_ur: string;
  description_en: string;
  description_ur: string;
  neighbors: string[];
  created_at: string;
};

export type UsageEvent = {
  id?: string;
  event_type: string;
  event_detail?: string | null;
  language: 'en' | 'ur';
};

export async function logUsage(
  eventType: string,
  language: 'en' | 'ur',
  detail?: string
): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('app_usage_log').insert({
      event_type: eventType,
      event_detail: detail ?? null,
      language,
    });
  } catch {
    // best-effort logging; never block UX
  }
}

export async function fetchCheckpoints(): Promise<Checkpoint[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('checkpoints')
    .select('*')
    .order('code');
  if (error) return [];
  return (data ?? []) as Checkpoint[];
}
