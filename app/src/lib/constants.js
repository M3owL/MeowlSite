/**
 * Single source of truth for navigation and every piece of editorial content.
 *
 * Anything the site owner is expected to edit lives here, not in JSX. Every
 * invented value is marked `PLACEHOLDER` -- confirm those before publishing.
 */

// ------------------------------------------------------------------ brand

/**
 * Version and build stamp shown in the footer.
 *
 * Both are replaced by Vite at build time (see the `define` block in
 * vite.config.js), so the version can never disagree with package.json. The
 * `typeof` guards keep the module importable in a plain Node context, where
 * those identifiers do not exist -- the render tests import this file.
 */
export const SITE_META = {
  version: typeof __APP_VERSION__ === 'undefined' ? 'dev' : __APP_VERSION__,
  builtAt: typeof __APP_BUILT_AT__ === 'undefined' ? null : __APP_BUILT_AT__,
};

export const BRAND = {
  name: 'Jakub Kłapot',
  /** Discord display handle. Kept as-is: it is a real account, not a brand. */
  handle: 'M3owL',
  discord: '_m3owl',
  email: 'jacob@polishforgames.com',
  role: 'Polish Game Translator',
  /** Shown under the name in the hero. */
  tagline: 'English → Polish localization for games.',
  location: 'Poland',
  availability: {
    open: true, // PLACEHOLDER -- flip to false when you stop taking work
    label: 'Taking on new projects',
    note: 'Replies usually within 10 hours, weekends included.',
  },
};

// ------------------------------------------------------------ navigation

export const NAV_TABS = [
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'contact', label: 'Contact' },
];

/** Tab the visitor lands on. */
export const DEFAULT_TAB = 'about';

// ------------------------------------------------------------------ about

export const ABOUT = {
  heading: 'I localize games into Polish.',
  intro:
    'English to Polish game localization and proofreading. Nothing should read like a translation.',
  focus: 'Indie & mid-size games',
  body: [
    'I am a Polish game translator working from English into Polish. I started working as a translator in late 2025 and I work with indie and mid-size studios.',
    'My work covers in-game text, UI strings, dialogue and subtitles. Proofreading is included with translation, along with an in-game text check when a playable build is available. I keep a glossary for every project so terminology stays consistent across patches and DLC.',
    'Send me the files, the word count or build access, and the deadline. I will send back a clear quote and delivery plan. The portfolio shows what the work looks like in practice.',
  ],
  /**
   * English into Polish only. Polish into English was on this list and was
   * never confirmed by the owner -- it is also a much stronger claim, since
   * translating into a non-native language is what agencies screen for first.
   */
  languagePairs: [{ from: 'English', to: 'Polish', primary: true }],
};

/** Public impact figures are edited from the admin panel and stored in Supabase. */
export const STATS = [
  { id: 'completedProjects', label: 'Projects completed', suffix: '+' },
  { id: 'translatedWords', label: 'Words translated', suffix: '+' },
];

// --------------------------------------------------------------- services

/** The supported work, split into the kinds of text a client may need help with. */
export const SERVICES = [
  {
    id: 'narrative',
    title: 'Narrative & world text',
    summary: 'Quest logs, item descriptions and story text.',
    detail:
      'English to Polish text that gives the game its voice. Terminology stays consistent across the world, with the meaning and tone intact.',
  },
  {
    id: 'dialogue',
    title: 'Dialogue & subtitles',
    summary: 'Lines that sound natural when a character says them.',
    detail:
      'Character dialogue and subtitles adapted for Polish rhythm, register and context while keeping each speaker recognizable.',
  },
  {
    id: 'interface',
    title: 'UI & gameplay text',
    summary: 'Menus, prompts and the small words players rely on.',
    detail:
      'Clear Polish for interface strings and in-game instructions, with variables and markup preserved and terms kept consistent.',
  },
  {
    id: 'proofreading',
    title: 'Polish proofreading',
    summary: 'Included with translation, or available on its own.',
    detail:
      'A second pass for accuracy, consistency and natural phrasing. Included at no extra charge when I translate the text; standalone proofreading is $0.008 per word.',
  },
  {
    id: 'lqa',
    title: 'Linguistic QA (LQA)',
    summary: 'A systematic language check inside a playable build.',
    detail:
      'I review Polish in context for cut-off strings, wrong terms, awkward phrasing and text that does not fit the moment. This is a separate service at $18 per hour, with a one-hour minimum.',
  },
];

export const PROCESS = [
  {
    step: '01',
    title: 'Brief',
    detail: 'You send the files, the context and the deadline. Screenshots help more than anything.',
  },
  {
    step: '02',
    title: 'Quote',
    detail: 'I confirm the price and delivery plan before work starts. LQA is billed at $18 per hour, with a one-hour minimum.',
  },
  {
    step: '03',
    title: 'Glossary & TM',
    detail: 'We lock down the terms that must stay consistent before a single line is translated.',
  },
  {
    step: '04',
    title: 'Translation',
    detail: 'Written for the target language first, checked against the source second.',
  },
  {
    step: '05',
    title: 'QA pass',
    detail: 'Proofreading and a basic in-game text check are included with translation when a playable build is available. Systematic LQA can be booked separately.',
  },
  {
    step: '06',
    title: 'Delivery & revisions',
    detail: 'Same format you sent, plus a note on anything I had to make a call on.',
  },
];

// ------------------------------------------------------------ rates

/** Translation includes proofreading and a basic in-game text check. */
export const RATES = [
  { service: 'Localization, English to Polish', unit: 'per word', price: '$0.015', prefix: 'From' },
  { service: 'Standalone proofreading', unit: 'per word', price: '$0.008' },
  { service: 'Linguistic QA (LQA)', unit: 'per hour', price: '$18', minimum: 'Minimum 1 hour' },
];

export const RATE_NOTES = {
  included: 'Proofreading and a basic in-game text check are included with translation when a playable build is available. A systematic LQA pass is available separately.',
  model: [
    'Localization and standalone proofreading are priced per word.',
    'LQA is $18 per hour with a one-hour minimum. I agree the scope with you before starting.',
  ],
  payment:
    'Payment by PayPal or bank transfer. If you need something else, ask — I am happy to work it out.',
  drivers: [
    'Source quality — clean strings are faster than a spreadsheet of fragments.',
  ],
  /**
   * There is no rush tier on purpose. The owner already turns work around
   * inside a day, so a surcharge for speed would be selling a problem the
   * client does not have -- and the old "under 72 hours: +30%" line contradicted
   * it outright.
   */
  turnaround: 'Delivery within one day on most projects, so there is no rush tier.',
  revisions:
    'Two rounds of revisions included within 14 days. If I got something wrong, I fix it free — no argument.',
};

// ------------------------------------------------------------- samples

/**
 * Worked examples shown on the About page and in the Services panel.
 *
 * These are written for this site, not lifted from a client build -- they are
 * labelled "illustrative" in the UI and must stay that way. Each one targets a
 * different problem, because "I can translate a sentence" is not what a studio
 * is buying: a UI string has to survive markup and variables, dialogue has to
 * carry a voice, and proofreading has to name the fault precisely.
 */
export const SAMPLES = [
  {
    id: 'dialogue',
    label: 'Dialogue',
    source: 'You again? I told you the road stays closed until the thaw.',
    target: 'Znowu ty? Mówiłam, że droga będzie zamknięta do odwilży.',
    note:
      'The speaker is a guard who has already said this twice. „Mówiłam” keeps the tired repetition; a neutral „Informowałam” would turn a warning into a memo.',
  },
  {
    id: 'interface',
    label: 'UI string',
    source: 'Press [E] to board the ferry. {Fare} zł is taken from your purse.',
    target: 'Naciśnij [E], aby wejść na prom. Z sakiewki zostanie pobrane {Fare} zł.',
    note:
      'The key prompt, the {Fare} variable and the currency suffix are all preserved verbatim. Polish puts the amount before the verb, so the sentence is rebuilt around the variable rather than translated word for word.',
  },
  {
    id: 'proofreading',
    label: 'Proofreading',
    source: 'Your inventory is full. Drop an item to pick this up.',
    machine: [
      { text: 'Twój ekwipunek ' },
      { text: 'jest pełny', changed: true },
      { text: '. ' },
      { text: 'Upuść', changed: true },
      { text: ' przedmiot, aby to podnieść.' },
    ],
    corrected: [
      { text: 'Ekwipunek ' },
      { text: 'jest pełny', changed: true },
      { text: '. ' },
      { text: 'Wyrzuć', changed: true },
      { text: ' coś, żeby to podnieść.' },
    ],
    changes: [
      '„Upuść” means to drop something by accident. The button throws an item away on purpose, so the verb has to be „wyrzuć”.',
      '„Aby” is correct but bookish; a HUD prompt reads faster with „żeby”.',
      '„Twój ekwipunek” adds a possessive Polish does not need in a prompt — the player knows whose bag it is.',
    ],
  },
];

// ------------------------------------------------------------- contact

export const CONTACT = {
  heading: 'Got a build that needs Polish?',
  intro:
    'Send me the files or build access, your deadline and a rough word count if relevant. I will reply with a clear quote and delivery plan.',
  alternateEmail: 'meowl.translation@gmail.com',
  channels: [
    { id: 'email', label: 'Email', value: 'jacob@polishforgames.com', href: 'mailto:jacob@polishforgames.com' },
    { id: 'discord', label: 'Discord', value: '_m3owl', href: null },
  ],
  // PLACEHOLDER -- confirm.
  // The 10 hours is a promise the owner makes, not an estimate -- keep it.
  responseTime: 'Within 10 hours of your message, weekends included.',
  timezone: 'CET (UTC+1)',
  payment: 'PayPal or bank transfer. Need something else? Ask — I am happy to work it out.',
};

// -------------------------------------------------- unchanged primitives

export const DEFAULT_CATEGORIES = [
  { category: 'Speed', value: 5 },
  { category: 'Communication', value: 5 },
  { category: 'Professionalism', value: 5 },
  { category: 'Reliability', value: 5 },
];

export const BUCKET_LIMITS = {
  avatar: 6 * 1024 * 1024,
  logo: 6 * 1024 * 1024,
  background: 12 * 1024 * 1024,
};

export const TOAST_MS = 2800;
