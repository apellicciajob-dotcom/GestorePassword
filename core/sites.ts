/**
 * Elenco LOCALE di siti e società comuni, per suggerire nome e URL mentre si scrive.
 * Nessuna richiesta di rete: l'elenco è incluso nell'app. Gli URL sono i domini ufficiali noti;
 * l'utente può sempre modificarli.
 */
export interface SiteSuggestion {
  name: string;
  url: string;
}

// [nome, url, ...alias di ricerca]
const RAW: ReadonlyArray<readonly [string, string, ...string[]]> = [
  // Operatori telefonici e utenze
  ['TIM (Telecom Italia)', 'https://www.tim.it', 'telecom', 'telecom italia', 'timvision'],
  ['Vodafone', 'https://www.vodafone.it'],
  ['WindTre', 'https://www.windtre.it', 'wind', 'tre', '3 italia'],
  ['Iliad', 'https://www.iliad.it'],
  ['Fastweb', 'https://www.fastweb.it'],
  ['PosteMobile', 'https://www.postemobile.it'],
  ['Ho. Mobile', 'https://www.ho-mobile.it', 'ho mobile'],
  ['Enel Energia', 'https://www.enel.it', 'enel'],
  ['Eni Plenitude', 'https://eniplenitude.com', 'eni', 'plenitude'],
  ['A2A', 'https://www.a2aenergia.eu'],
  ['Edison', 'https://www.edison.it'],
  ['Hera', 'https://www.gruppohera.it'],
  ['Sky Italia', 'https://www.sky.it', 'sky'],
  ['DAZN', 'https://www.dazn.com'],
  // Banche e finanza
  ['Intesa Sanpaolo', 'https://www.intesasanpaolo.com', 'intesa', 'sanpaolo'],
  ['UniCredit', 'https://www.unicredit.it', 'unicredit'],
  ['Banco BPM', 'https://www.bancobpm.it', 'bpm'],
  ['BPER Banca', 'https://www.bper.it', 'bper'],
  ['Monte dei Paschi di Siena', 'https://www.mps.it', 'mps', 'monte paschi'],
  ['Banca Mediolanum', 'https://www.bancamediolanum.it', 'mediolanum'],
  ['Fineco', 'https://www.finecobank.com', 'finecobank'],
  ['ING', 'https://www.ing.it'],
  ['N26', 'https://n26.com'],
  ['Revolut', 'https://www.revolut.com'],
  ['Hype', 'https://www.hype.it'],
  ['PayPal', 'https://www.paypal.com'],
  ['Satispay', 'https://www.satispay.com'],
  ['Postepay / Poste Italiane', 'https://www.poste.it', 'poste', 'postepay', 'bancoposta'],
  ['American Express', 'https://www.americanexpress.com', 'amex'],
  ['Nexi', 'https://www.nexi.it'],
  ['Mooney', 'https://www.mooney.it'],
  // Pubblica amministrazione
  ['INPS', 'https://www.inps.it'],
  ['Agenzia delle Entrate', 'https://www.agenziaentrate.gov.it', 'entrate', 'fisco'],
  ['SPID', 'https://www.spid.gov.it'],
  ["CIE (Carta d'Identità Elettronica)", 'https://www.cartaidentita.interno.gov.it', 'cie'],
  ['Fascicolo Sanitario Elettronico', 'https://www.fascicolosanitario.gov.it', 'fse'],
  ['Servizi Poste (PosteID)', 'https://posteid.poste.it', 'posteid'],
  ['ANPR', 'https://www.anagrafenazionale.interno.it', 'anagrafe'],
  ['PagoPA', 'https://www.pagopa.gov.it'],
  ['Aruba', 'https://www.aruba.it', 'aruba pec', 'firma digitale'],
  ['InfoCert', 'https://www.infocert.it'],
  ['Namirial', 'https://www.namirial.com'],
  ['Lepida', 'https://www.lepida.it'],
  // Posta e cloud
  ['Gmail', 'https://mail.google.com', 'google mail'],
  ['Google', 'https://accounts.google.com', 'google account'],
  ['Outlook / Hotmail', 'https://outlook.live.com', 'hotmail', 'outlook', 'live'],
  ['Microsoft', 'https://account.microsoft.com', 'microsoft account', 'office'],
  ['Yahoo', 'https://login.yahoo.com'],
  ['iCloud / Apple', 'https://www.icloud.com', 'apple', 'apple id', 'icloud'],
  ['Libero', 'https://login.libero.it'],
  ['Virgilio', 'https://login.virgilio.it'],
  ['Tiscali', 'https://www.tiscali.it'],
  ['Proton', 'https://account.proton.me', 'protonmail', 'proton mail'],
  ['Dropbox', 'https://www.dropbox.com'],
  ['OneDrive', 'https://onedrive.live.com'],
  ['Google Drive', 'https://drive.google.com'],
  ['WeTransfer', 'https://wetransfer.com'],
  // Social e messaggistica
  ['Facebook', 'https://www.facebook.com'],
  ['Instagram', 'https://www.instagram.com'],
  ['X (Twitter)', 'https://x.com', 'twitter'],
  ['LinkedIn', 'https://www.linkedin.com'],
  ['TikTok', 'https://www.tiktok.com'],
  ['Snapchat', 'https://www.snapchat.com'],
  ['Pinterest', 'https://www.pinterest.it'],
  ['Reddit', 'https://www.reddit.com'],
  ['WhatsApp', 'https://web.whatsapp.com'],
  ['Telegram', 'https://web.telegram.org'],
  ['Discord', 'https://discord.com'],
  ['Skype', 'https://www.skype.com'],
  ['Zoom', 'https://zoom.us'],
  // Shopping e viaggi
  ['Amazon', 'https://www.amazon.it'],
  ['eBay', 'https://www.ebay.it'],
  ['Zalando', 'https://www.zalando.it'],
  ['AliExpress', 'https://www.aliexpress.com'],
  ['Subito', 'https://www.subito.it'],
  ['Vinted', 'https://www.vinted.it'],
  ['IKEA', 'https://www.ikea.com/it'],
  ['MediaWorld', 'https://www.mediaworld.it'],
  ['Unieuro', 'https://www.unieuro.it'],
  ['Esselunga', 'https://www.esselunga.it'],
  ['Coop', 'https://www.coop.it'],
  ['Booking.com', 'https://www.booking.com', 'booking'],
  ['Airbnb', 'https://www.airbnb.it'],
  ['Trenitalia', 'https://www.trenitalia.com'],
  ['Italo', 'https://www.italotreno.it', 'italo treno'],
  ['Ryanair', 'https://www.ryanair.com'],
  ['ITA Airways', 'https://www.ita-airways.com', 'alitalia', 'ita'],
  ['easyJet', 'https://www.easyjet.com'],
  // Intrattenimento e sviluppo
  ['Netflix', 'https://www.netflix.com'],
  ['Spotify', 'https://www.spotify.com'],
  ['YouTube', 'https://www.youtube.com'],
  ['Disney+', 'https://www.disneyplus.com', 'disney'],
  ['Prime Video', 'https://www.primevideo.com'],
  ['Twitch', 'https://www.twitch.tv'],
  ['Steam', 'https://store.steampowered.com'],
  ['PlayStation', 'https://www.playstation.com', 'psn'],
  ['Xbox', 'https://www.xbox.com'],
  ['Nintendo', 'https://accounts.nintendo.com'],
  ['GitHub', 'https://github.com'],
  ['GitLab', 'https://gitlab.com'],
  ['Cloudflare', 'https://dash.cloudflare.com'],
  ['OpenAI', 'https://platform.openai.com', 'chatgpt'],
  ['Anthropic', 'https://console.anthropic.com', 'claude'],
  ['Amazon Web Services', 'https://aws.amazon.com', 'aws'],
];

export const SITES: readonly SiteSuggestion[] = RAW.map(([name, url]) => ({ name, url }));

const fold = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9+ ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const INDEX = RAW.map(([name, url, ...aliases], i) => ({
  site: SITES[i]!,
  keys: [name, ...aliases].map(fold),
  url,
}));

/** Suggerimenti per ciò che l'utente sta scrivendo: prima chi inizia con il testo, poi chi lo contiene. */
export function suggestSites(query: string, limit = 6): SiteSuggestion[] {
  const q = fold(query);
  if (q.length < 2) return [];
  const starts: SiteSuggestion[] = [];
  const contains: SiteSuggestion[] = [];
  for (const e of INDEX) {
    if (e.keys.some((k) => k.startsWith(q) || k.split(' ').some((w) => w.startsWith(q))))
      starts.push(e.site);
    else if (e.keys.some((k) => k.includes(q))) contains.push(e.site);
  }
  return [...starts, ...contains].slice(0, limit);
}

/**
 * Ipotesi di URL per un nome che non è nell'elenco: "Mia Banca" -> https://www.miabanca.com.
 * È solo un'ipotesi da verificare. Restituisce '' se il nome non è convertibile in un dominio.
 */
export function guessUrl(name: string): string {
  const slug = fold(name).replace(/[^a-z0-9]/g, '');
  if (slug.length < 2 || slug.length > 60 || /^\d+$/.test(slug)) return '';
  return `https://www.${slug}.com`;
}

/** Il testo è già un indirizzo o un dominio ("esempio.it")? Allora non si ipotizza nulla. */
export function looksLikeUrl(text: string): boolean {
  return /^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(text.trim());
}

/**
 * Corrispondenza PRUDENTE per la correzione automatica degli URL mancanti: solo se il nome coincide con
 * un nome/alias dell'elenco, oppure inizia con esso come parola intera ("Gmail personale" -> Gmail).
 * Niente corrispondenze "contiene": meglio nessuna proposta che un sito sbagliato.
 */
export function matchSite(name: string): SiteSuggestion | null {
  const n = fold(name);
  if (n.length < 3) return null;
  for (const e of INDEX) if (e.keys.includes(n)) return e.site;
  for (const e of INDEX) {
    if (e.keys.some((k) => k.length >= 4 && n.startsWith(`${k} `))) return e.site;
  }
  return null;
}
