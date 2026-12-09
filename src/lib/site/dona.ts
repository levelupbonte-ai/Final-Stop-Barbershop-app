// Dona, the LevelUp assistant for visitors (docs/dona-plan.md in leveldashs).
// Shows only when the owner turned her on in the LevelUp dashboard: the public
// RPC returns her look (name, colour, welcome) or null. public/js/dona.js is a
// copy of levelup-ecosystem.com/sdk/v1/dona.js, served from this site so the
// CSP keeps script-src 'self'; it talks only to the /api/v1/dona relay.
import { supabase, WEBSITE_ID, isSupabaseConfigured } from '../supabase';

declare global {
  interface Window {
    LevelUp?: { _dona?: { api: string; site: string; look: unknown; liftMobile?: number } };
  }
}

export async function loadDona(): Promise<void> {
  if (!isSupabaseConfigured || typeof window === 'undefined' || window.LevelUp?._dona) return;
  const { data, error } = await supabase.rpc('get_dona_public', { p_website_id: WEBSITE_ID });
  if (error || !data || typeof data !== 'object') return;
  window.LevelUp = window.LevelUp ?? {};
  // liftMobile: room for the call/book bar fixed at the bottom on phones.
  window.LevelUp._dona = { api: 'https://levelup-ecosystem.com/api/v1/', site: WEBSITE_ID, look: data, liftMobile: 76 };
  const s = document.createElement('script');
  s.src = '/js/dona.js';
  s.async = true;
  document.head.appendChild(s);
}
