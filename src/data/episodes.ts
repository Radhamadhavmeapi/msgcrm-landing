// Published episodes, fetched from the backend once per build (all pages share this module).
// If the API can't be read, the build FAILS on purpose: the live site then keeps its current episodes
// instead of being replaced by a version without them. Zero published episodes is fine (see /episodes).
// EPISODES_API overrides the endpoint (used to test with a local mock).
const API = process.env.EPISODES_API || 'https://loginapi.msgcrm.in/api/public/episodes';

export interface Episode {
  slug: string;
  label: string; // badge: "EP 11", "Short"
  onHome: boolean;
  title: string;
  description: string;
  transcript: string;
  cover: string;
  // The player on the page: exactly one of these is set (or neither). The API's video_source decides.
  video: string; // MP4
  youtubeId: string;
  industries: string[];
  features: string[];
  publishedAt: string; // ISO, '' when unknown
  duration: number; // seconds, 0 when unknown
  links: { instagram: string; youtube: string; facebook: string };
}
type Raw = Record<string, any>;

// Wording we don't use on msgcrm.in. Episodes containing it are left out of the site (and logged) until reworded.
const BLOCKED = /(?<!\bnot (?:the|an) )\bofficial\s+(?:whatsapp\s+)?(?:business\s+)?api\b|\bban[\s-]?proof\b/i;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function getJson(url: string): Promise<Raw> {
  let last = '';
  for (let i = 0; i < 4; i++) {
    let wait = 1500 * (i + 1);
    try {
      const res = await fetch(url, { headers: { accept: 'application/json', 'user-agent': 'msgcrm-landing-build' }, signal: AbortSignal.timeout(20000) });
      if (res.ok) return (await res.json()) as Raw;
      last = `HTTP ${res.status}`;
      if (res.status === 429) wait = Math.min(Number(res.headers.get('retry-after')) || 30, 60) * 1000;
      else if (res.status < 500) break;
    } catch (e) { last = (e as Error).message; }
    if (i < 3) await sleep(wait);
  }
  throw new Error(`[episodes] Could not read ${url} (${last}). Build stopped so the live site keeps its current episodes.`);
}

const first = (o: Raw, ...keys: string[]) => {
  for (const k of keys) { const v = k.split('.').reduce<any>((a, p) => a?.[p], o); if (v !== undefined && v !== null && v !== '') return v; }
  return undefined;
};
const text = (v: any): string => {
  if (v === undefined || v === null) return '';
  if (Array.isArray(v)) return v.map((x) => text(typeof x === 'object' && x ? x.text ?? x.line ?? '' : x)).filter(Boolean).join('\n');
  return String(v).replace(/<br\s*\/?>|<\/p>/gi, '\n').replace(/<\/?[a-z][^>]*>/gi, '').replace(/\r/g, '')
    .replace(/[\u{1D400}-\u{1D7FF}]+/gu, (m) => m.normalize('NFKC')).trim(); // "fancy" bold letters -> normal text
};
const url = (v: any): string => {
  const s = typeof v === 'object' && v ? v.url ?? v.src : v;
  if (!s) return '';
  try { const u = new URL(String(s), API); return /^https?:$/.test(u.protocol) ? u.href : ''; } catch { return ''; }
};
// Titles and descriptions are written for social media: drop hashtags and the "| MsgCRM EP 10" ending.
const cleanTitle = (s: string) => s.replace(/(^|\s)#[\p{L}\p{N}_]+/gu, ' ').replace(/\s*\|\s*MsgCRM(\s+EP\s*\d+)?\s*$/i, '').replace(/\s+/g, ' ').trim();
const cleanDesc = (s: string) => s.replace(/(\s*#[\p{L}\p{N}_]+)+\s*$/u, '').trim();
const ytId = (u: string) => u.match(/(?:[?&]v=|youtu\.be\/|\/shorts\/|\/embed\/)([\w-]{11})/)?.[1] ?? '';
const labels = (v: any): string[] =>
  (Array.isArray(v) ? v : v ? [v] : []).map((x) => text(typeof x === 'object' ? x.label ?? x.name ?? x.title : x)).filter(Boolean);
const seconds = (v: any): number => {
  if (typeof v === 'string' && v.includes(':')) return v.split(':').reduce((a, p) => a * 60 + Number(p), 0) || 0;
  return Math.round(Number(v)) || 0;
};

function normalise(r: Raw): Episode {
  const slug = String(r.slug ?? '');
  const title = cleanTitle(text(first(r, 'title', 'name')));
  if (!/^[a-z0-9][a-z0-9_-]*$/i.test(slug) || !title) throw new Error(`[episodes] Episode without a valid slug or title. Fields received: ${Object.keys(r).join(', ')}`);
  const date = new Date(r.published_at ?? NaN);
  // video_source: "mp4" | "youtube". Without it (or if that video is missing) use the MP4 if there is one, else YouTube.
  const mp4 = url(r.video_url);
  const yt = ytId(url(r.youtube_url)) || ytId(mp4);
  const isMp4 = !!mp4 && !ytId(mp4);
  const useYoutube = !!yt && (String(r.video_source ?? '').toLowerCase() === 'youtube' || !isMp4);
  const ep: Episode = {
    slug, title,
    label: text(r.label) || (r.episode_no ? `EP ${r.episode_no}` : ''),
    onHome: r.show_on_home !== false,
    description: cleanDesc(text(r.description)),
    transcript: text(r.transcript),
    cover: url(r.cover_url),
    video: !useYoutube && isMp4 ? mp4 : '',
    youtubeId: useYoutube ? yt : '',
    industries: labels(r.industry),
    features: labels(r.feature),
    publishedAt: isNaN(+date) ? '' : date.toISOString(),
    duration: seconds(r.duration_sec),
    links: {
      instagram: url(r.instagram_url),
      youtube: url(r.youtube_url) || (yt ? `https://www.youtube.com/watch?v=${yt}` : ''),
      facebook: url(r.facebook_url),
    },
  };
  const missing = (['cover', 'video', 'description', 'transcript', 'publishedAt'] as const).filter((k) => !ep[k] && !(k === 'video' && ep.youtubeId));
  if (missing.length) console.log(`[episodes] ${ep.label || slug}: no ${missing.join(', ')}`);
  return ep;
}

async function load() {
  const rows: Raw[] = [];
  let redirects: Raw[] = [];
  for (let page = 1, last = 1; page <= last; page++) {
    const body = await getJson(`${API}?per_page=50&page=${page}`);
    if (!Array.isArray(body.data)) throw new Error('[episodes] The API response has no "data" list. Build stopped.');
    rows.push(...body.data);
    if (page === 1 && Array.isArray(body.redirects)) redirects = body.redirects;
    last = Number(body.meta?.last_page) || 1;
  }
  // The list may leave out long fields such as the transcript: read those episodes one by one.
  const full: Raw[] = [];
  for (const r of rows) {
    if (r.transcript || !r.slug) { full.push(r); continue; }
    const d = await getJson(`${API}/${encodeURIComponent(r.slug)}`);
    const detail = d.data ?? d.episode ?? d;
    full.push({ ...r, ...(detail && typeof detail === 'object' && !Array.isArray(detail) ? detail : {}) });
  }
  const list = full.filter((r) => {
    if (!BLOCKED.test(`${text(r.title)}\n${text(r.description)}\n${text(r.transcript)}`)) return true;
    console.log(`${process.env.GITHUB_ACTIONS ? '::warning::' : 'Warning: '}[episodes] Left out "${r.slug}": it uses "official API" or "ban-proof" wording.`);
    return false;
  }).map(normalise);
  const slugs = new Set(list.map((e) => e.slug));
  if (slugs.size !== list.length) throw new Error('[episodes] Two episodes have the same slug.');
  list.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  // Renamed episodes: old slug -> new slug (only when the target exists).
  const tail = (v: any) => String(v ?? '').split('/').filter(Boolean).pop() ?? '';
  const moved = redirects
    .map((r) => ({ from: tail(first(r, 'from', 'old_slug', 'old')), to: tail(first(r, 'to', 'new_slug', 'new', 'slug')) }))
    .filter((r) => /^[a-z0-9][a-z0-9_-]*$/i.test(r.from) && slugs.has(r.to) && !slugs.has(r.from));
  console.log(`[episodes] ${list.length} published episode(s) loaded.`);
  return { list, moved };
}

const data = await load();
/** Published episodes, newest first. */
export const EPISODES = data.list;
export const EPISODE_REDIRECTS = data.moved;
export const FALLBACK_COVER = '/episodes/cover.svg';
export const meta = (e: Episode) => [e.industries.join(', '), e.features.join(', ')].filter(Boolean).join(' · ');
