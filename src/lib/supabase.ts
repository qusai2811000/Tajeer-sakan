import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabase = url && key ? createClient(url, key) : null;

export const photoUrl = (path?: string | null) => {
  if (!path || !supabase) return null;
  if (/^https?:\/\//.test(path)) return path;
  return supabase.storage.from("property-photos").getPublicUrl(path).data.publicUrl;
};
