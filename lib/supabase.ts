import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL as string;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
  },
});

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
  const { data, error } = await supabase
    .from('checkpoints')
    .select('*')
    .order('code');
  if (error) return [];
  return (data ?? []) as Checkpoint[];
}
