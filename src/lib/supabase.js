import { createClient } from '@supabase/supabase-js';

const { VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: key } = import.meta.env;

// null until the keys are put in .env.local
export const supabase = url && key ? createClient(url, key) : null;
