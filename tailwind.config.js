/**
 * MeowlSite design tokens.
 *
 * Tailwind 3. Do NOT introduce Tailwind 4 syntax (@import "tailwindcss" /
 * @tailwindcss/postcss) -- postcss.config.js and app/src/index.css would break.
 *
 * DIRECTION: a printed specimen set in ink, not a product landing page. Deep
 * warm ground, cream type, one terracotta accent, hairline rules, square
 * corners. Hierarchy comes from type size and space -- never from glow,
 * gradient or elevation.
 *
 * The token NAMES are unchanged (`void`, `surface`, `ink`, `muted`, `faint`,
 * `line`, `accent`) because every component already speaks them -- the palette
 * behind them is what moved. The legacy `dark` / `darker` aliases stay
 * registered so anything not yet rewritten still resolves.
 */
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./app/index.html', './app/src/**/*.{js,jsx}'],
  theme: {
    extend: {
      screens: {
        xs: '420px',
      },

      colors: {
        // ---- legacy aliases (do not remove) --------------------------------
        dark: '#201c16',
        darker: '#1a1712',

        // ---- surfaces ------------------------------------------------------
        // `void` is the page ground; it is also the colour used for type that
        // sits on ink-filled elements (buttons, chips over artwork).
        void: '#1a1712',
        surface: {
          DEFAULT: '#201c16',
          2: '#262119',
          3: '#2e281f',
        },

        // ---- hairlines -----------------------------------------------------
        line: 'rgba(236, 228, 211, 0.14)',
        'line-strong': 'rgba(236, 228, 211, 0.32)',

        // ---- accent --------------------------------------------------------
        // One terracotta, used for emphasis and nothing else. Light enough to
        // clear 5.4:1 on the ground, so it can carry small labels.
        accent: {
          DEFAULT: '#cf7558',
          2: '#e08e70',
          3: '#8a4632',
        },
        iris: '#a89a72',

        // ---- type ----------------------------------------------------------
        ink: '#ece4d3',
        muted: '#b0a795',
        // 4.8:1 on the ground -- the 13px captions this carries clear AA.
        faint: '#8b8371',

        // ---- status --------------------------------------------------------
        // Overriding the shades the components actually use keeps a single
        // palette. These are muted, not neon: a status dot, not a signal flare.
        red: {
          50: '#2b1a16',
          100: '#3a221c',
          200: '#e08e82',
          300: '#d9786b',
          400: '#cf6a5c',
          500: '#c05a4c',
          600: '#b04c3f',
        },
        rose: {
          200: '#d9786b',
          400: '#cf6a5c',
        },
        emerald: {
          200: '#74b08a',
          400: '#74b08a',
          500: '#74b08a',
        },
        amber: {
          200: '#c9a45f',
          300: '#d3b06c',
          600: '#c9a45f',
          700: '#d3b06c',
        },
      },

      fontFamily: {
        // One family, no second voice. Source Sans 3 is a humanist text
        // grotesque with even stroke weight, which is what makes it restful
        // at 68px on a dark ground: the serif it replaced had hairline
        // strokes, and light hairline strokes on near-black bloom badly
        // enough to read as a blur.
        sans: [
          '"Source Sans 3"',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
        // `display` stays as a key so `font-display` keeps resolving across
        // the components; hierarchy now comes from weight, size and tracking
        // rather than from a change of face.
        display: [
          '"Source Sans 3"',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
        // Mono is retired as a *typeface* but not as a class name: `font-mono`
        // is scattered through the app for invite codes, handles and averages.
        // It resolves to the sans. Plain strings only -- Tailwind 3's
        // fontFamily takes family names, and an options object in the array
        // is stringified into the stylesheet as `[object Object]`, which
        // invalidates the whole declaration. The tabular figures those labels
        // wanted are added to the same class in index.css.
        mono: ['"Source Sans 3"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },

      // Fluid scale, tightened. Headlines step down rather than shout. A
      // grotesque needs more negative tracking than a serif at the same size,
      // otherwise the display sizes read as loose.
      fontSize: {
        'display-1': ['clamp(2.5rem, 4.6vw, 4rem)', { lineHeight: '1.05', letterSpacing: '-0.032em' }],
        'display-2': ['clamp(1.75rem, 3vw, 2.5rem)', { lineHeight: '1.14', letterSpacing: '-0.026em' }],
        h1: ['clamp(1.625rem, 2.4vw, 2.125rem)', { lineHeight: '1.2', letterSpacing: '-0.021em' }],
        h2: ['clamp(1.375rem, 1.9vw, 1.625rem)', { lineHeight: '1.26', letterSpacing: '-0.018em' }],
        h3: ['1.1875rem', { lineHeight: '1.35', letterSpacing: '-0.012em' }],
        h4: ['1rem', { lineHeight: '1.45', letterSpacing: '-0.006em' }],
        'body-lg': ['1.0625rem', { lineHeight: '1.72' }],
        body: ['0.9375rem', { lineHeight: '1.68' }],
        caption: ['0.8125rem', { lineHeight: '1.55' }],
        eyebrow: ['0.6875rem', { lineHeight: '1', letterSpacing: '0.14em' }],
      },

      // Square. A printed sheet does not have 28px corners.
      borderRadius: {
        sm: '2px',
        md: '3px',
        lg: '4px',
        xl: '5px',
        '2xl': '6px',
        '3xl': '8px',
      },

      // Depth is not a design tool here. Cards sit on the page, they do not
      // float above it. On a dark ground a soft shadow reads as a smudge, so
      // only the modal keeps one -- and it is black, not ink.
      boxShadow: {
        e1: '0 1px 1px rgba(0, 0, 0, 0.3)',
        e2: '0 1px 2px rgba(0, 0, 0, 0.35)',
        e3: '0 6px 20px -16px rgba(0, 0, 0, 0.8)',
        e4: '0 24px 60px -24px rgba(0, 0, 0, 0.9)',
        glow: 'none',
        'glow-sm': 'none',
        'glow-lg': 'none',
        hairline: 'none',
      },

      // Named `expo` / `spring` / `soft` rather than `out` on purpose: overriding
      // Tailwind's built-in `ease-out` key would silently change its meaning.
      transitionTimingFunction: {
        expo: 'cubic-bezier(0.16, 1, 0.3, 1)',
        spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        soft: 'cubic-bezier(0.65, 0, 0.35, 1)',
      },

      transitionDuration: {
        250: '250ms',
        400: '400ms',
        700: '700ms',
      },

      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        // Kept for compatibility; nothing paints it any more.
        'grid-lines':
          'linear-gradient(to right, rgba(236,228,211,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(236,228,211,0.05) 1px, transparent 1px)',
      },

      backgroundSize: {
        'grid-size': '56px 56px',
      },

      keyframes: {
        // ---- kept from the original config ---------------------------------
        scroll: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },

        // ---- entrance ------------------------------------------------------
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.985)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        blurIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideInDown: {
          '0%': { opacity: '0', transform: 'translateY(-12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },

        // ---- tab transitions ----------------------------------------------
        tabIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        tabOut: {
          '0%': { opacity: '1', transform: 'translateY(0)' },
          '100%': { opacity: '0', transform: 'translateY(-4px)' },
        },

        // ---- ambience ------------------------------------------------------
        aurora: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '33%': { transform: 'translate3d(6%, -4%, 0) scale(1.12)' },
          '66%': { transform: 'translate3d(-5%, 5%, 0) scale(1.06)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        gradientPan: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        spinSlow: {
          to: { transform: 'rotate(360deg)' },
        },

        // ---- feedback ------------------------------------------------------
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.9)', opacity: '1' },
          '70%': { transform: 'scale(2.2)', opacity: '0' },
          '100%': { transform: 'scale(2.2)', opacity: '0' },
        },
      },

      animation: {
        // kept
        scroll: 'scroll 30s linear infinite',
        'fade-in': 'fadeIn 0.25s ease-out forwards',

        // entrance
        'fade-up': 'fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'scale-in': 'scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'blur-in': 'blurIn 0.4s ease-out forwards',
        'slide-in-right': 'slideInRight 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-in-down': 'slideInDown 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards',

        // tabs
        'tab-in': 'tabIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'tab-out': 'tabOut 0.15s cubic-bezier(0.65, 0, 0.35, 1) forwards',

        // ambience
        aurora: 'aurora 26s ease-in-out infinite',
        'aurora-slow': 'aurora 38s ease-in-out infinite',
        float: 'float 7s ease-in-out infinite',
        'gradient-pan': 'gradientPan 8s ease-in-out infinite',
        'spin-slow': 'spinSlow 18s linear infinite',

        // feedback
        shimmer: 'shimmer 1.6s ease-in-out infinite',
        'pulse-ring': 'pulseRing 2.4s cubic-bezier(0.65, 0, 0.35, 1) infinite',
      },
    },
  },
  plugins: [],
};
