/**
 * MeowlSite design tokens.
 *
 * Tailwind 3. Do NOT introduce Tailwind 4 syntax (@import "tailwindcss" /
 * @tailwindcss/postcss) -- postcss.config.js and app/src/index.css would break.
 *
 * DIRECTION: a printed specimen sheet, not a product landing page. Warm paper,
 * ink type, one brick accent, hairline rules, square corners. Hierarchy comes
 * from type size and space, never from glow, gradient or elevation.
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
        dark: '#eae5d8',
        darker: '#f2efe6',

        // ---- surfaces ------------------------------------------------------
        // `void` is the page itself; it is also the "paper" colour used for
        // type that sits on ink-filled elements (buttons, chips over artwork).
        void: '#f2efe6',
        surface: {
          DEFAULT: '#faf8f2',
          2: '#f0ecdf',
          3: '#e5dfd0',
        },

        // ---- hairlines -----------------------------------------------------
        line: 'rgba(27, 25, 21, 0.13)',
        'line-strong': 'rgba(27, 25, 21, 0.28)',

        // ---- accent --------------------------------------------------------
        // One brick red, used for emphasis and nothing else. `accent` stays a
        // DEFAULT-carrying scale so `text-accent`, `bg-accent/10`,
        // `border-accent/35` and `from-accent` keep working.
        accent: {
          DEFAULT: '#9a3b28',
          2: '#7c2c1d',
          3: '#c08063',
        },
        iris: '#6f6244',

        // ---- type ----------------------------------------------------------
        ink: '#1b1915',
        muted: '#55504a',
        // 4.0:1 on paper was below AA for the 13px captions this is used on.
        // #6b6558 measures 5.0:1 and still reads as secondary.
        faint: '#6b6558',

        // ---- status --------------------------------------------------------
        // Overriding the shades the components actually use keeps a single
        // palette. Raw `text-emerald-400` on paper would glow; these do not.
        red: {
          50: '#f8ece8',
          100: '#f0d9d3',
          200: '#8e2f21',
          300: '#7a281c',
          400: '#a8402f',
          500: '#9a3b28',
          600: '#7c2c1d',
        },
        rose: {
          200: '#8e3b34',
          400: '#a8402f',
        },
        emerald: {
          200: '#27573f',
          400: '#2e6b4c',
          500: '#2e6b4c',
        },
        amber: {
          200: '#7a5a1e',
          300: '#8a6420',
          600: '#a07a2a',
          700: '#8a6420',
        },
      },

      fontFamily: {
        sans: [
          '"Instrument Sans"',
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
        // An old-style serif carries the headlines. It has more character at
        // 64px than any geometric sans, and it is the single clearest signal
        // that a person set this page rather than a template.
        display: [
          'Newsreader',
          'Iowan Old Style',
          'Georgia',
          'Times New Roman',
          'serif',
        ],
        // Mono is retired as a *typeface* but not as a class name: `font-mono`
        // is scattered through the app for figures and dates. It now resolves
        // to the sans with tabular figures, which is what those labels wanted.
        mono: [
          '"Instrument Sans"',
          'Inter',
          'ui-sans-serif',
          'system-ui',
          'sans-serif',
          {
            fontFeatureSettings: '"tnum" 1, "ss01" 1',
            fontVariantNumeric: 'tabular-nums',
          },
        ],
      },

      // Fluid scale, tightened. Headlines step down rather than shout.
      fontSize: {
        'display-1': ['clamp(2.5rem, 4.6vw, 4rem)', { lineHeight: '1.04', letterSpacing: '-0.022em' }],
        'display-2': ['clamp(1.75rem, 3vw, 2.5rem)', { lineHeight: '1.12', letterSpacing: '-0.018em' }],
        h1: ['clamp(1.625rem, 2.4vw, 2.125rem)', { lineHeight: '1.18', letterSpacing: '-0.014em' }],
        h2: ['clamp(1.375rem, 1.9vw, 1.625rem)', { lineHeight: '1.24', letterSpacing: '-0.012em' }],
        h3: ['1.1875rem', { lineHeight: '1.35', letterSpacing: '-0.008em' }],
        h4: ['1rem', { lineHeight: '1.45' }],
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
      // float above it, so the elevation ramp is almost flat and the glows are
      // gone entirely (they are still named so old classes resolve).
      boxShadow: {
        e1: '0 1px 1px rgba(27, 25, 21, 0.04)',
        e2: '0 1px 2px rgba(27, 25, 21, 0.05)',
        e3: '0 6px 20px -16px rgba(27, 25, 21, 0.28)',
        e4: '0 14px 36px -22px rgba(27, 25, 21, 0.32)',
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
          'linear-gradient(to right, rgba(27,25,21,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(27,25,21,0.05) 1px, transparent 1px)',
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
