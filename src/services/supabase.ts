import { createClient } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";

const SUPABASE_URL = "https://usthfdowurhnrsfkbqwr.supabase.co";
const SUPABASE_KEY = "sb_publishable_CyZ0S2SnkhFrWgnOzUTQUg_b18kMEEY";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
