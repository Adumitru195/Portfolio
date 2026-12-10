/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Cabinet Grotesk', 'sans-serif'],
        body: ['Geist', 'sans-serif'],
        // Porchlight case study only: the product's own typefaces.
        'porch-display': ['"Fraunces Variable"', 'Georgia', 'serif'],
        'porch-body': ['"Instrument Sans Variable"', 'system-ui', 'sans-serif'],
        // Afterglow Cinema case study only: the product's own typefaces.
        'glow-display': ['"Space Grotesk Variable"', 'system-ui', 'sans-serif'],
        'glow-body': ['"Inter Variable"', 'system-ui', 'sans-serif'],
        // Wovenward case study only: the product's own typefaces.
        'wove-display': ['"Newsreader Variable"', '"Iowan Old Style"', 'Georgia', 'serif'],
        'wove-body': ['"Manrope Variable"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        // Bayvelto case study only: the brand's display and interface typefaces.
        'bay-display': ['"Sora Variable"', 'system-ui', 'sans-serif'],
        'bay-body': ['"Inter Variable"', 'system-ui', 'sans-serif'],
        // Typography Systems case study only: a Didone display face, echoing the
        // Didot and Bodoni titles in ONE-X, with a restrained sans for support.
        'type-display': ['"Bodoni Moda Variable"', 'Didot', '"Bodoni 72"', 'Georgia', 'serif'],
        'type-body': ['"Instrument Sans Variable"', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Porchlight case study only: tokens from the product's design system.
        porch: {
          cream: '#FBF8F3',
          sunken: '#F4EFE7',
          green: '#24563F',
          'green-dark': '#1B4532',
          'green-soft': '#E5EEE8',
          brass: '#B8893A',
          'brass-text': '#845D17',
          'brass-soft': '#F6ECD8',
          charcoal: '#1D1B18',
          muted: '#5A544B',
          border: '#E3DBCF',
          control: '#8F8475',
          pending: '#7A5200',
          'pending-bg': '#FBF0D6',
          'pending-border': '#E9CF93',
        },
        // Afterglow Cinema case study only: midnight + lavender tokens from the
        // product's styles.css.
        glow: {
          bg: '#141827',
          deep: '#0E111C',
          surface: '#1E2436',
          raised: '#282F45',
          line: '#394158',
          'line-strong': '#737C9C',
          text: '#F5F2EB',
          muted: '#C0C5D4',
          faint: '#9AA1B5',
          accent: '#B8A4EF',
          'accent-hover': '#CABAF5',
          ink: '#141827',
          paper: '#F5F2EB',
          'paper-muted': '#545A72',
          flag: '#5B45A8',
        },
        // Bayvelto case study only: the V1.1 brand palette (midnight navy,
        // electric blue, cool slate, soft silver) plus page tints. blue-text is
        // for small accent text on light surfaces (6.2:1 or better); electric
        // blue carries only white bold text (4.88:1) and decoration.
        bay: {
          paper: '#F5F7FB',
          band: '#EAEEF5',
          surface: '#FFFFFF',
          navy: '#0B1B3B',
          'navy-raised': '#13284F',
          'navy-line': '#2A3F66',
          blue: '#2563FF',
          'blue-hover': '#1D4FD8',
          'blue-text': '#1D4FD8',
          'blue-light': '#8FB0FF',
          slate: '#475569',
          muted: '#5B6576',
          silver: '#E5E7EB',
          'on-navy': '#B6C2D6',
          line: '#D5DCE7',
          control: '#8A96AB',
        },
        // Wovenward case study only: tokens from the product's tokens.css.
        wove: {
          porcelain: '#F5F2EC',
          band: '#ECE6DC',
          surface: '#FFFFFF',
          ink: '#252824',
          muted: '#5A5D56',
          secondary: '#474A44',
          hairline: '#DDD6CA',
          control: '#8A8377',
          indigo: '#344A64',
          'indigo-hover': '#283B52',
          clay: '#B9785F',
          'clay-text': '#8C4E37',
          'clay-tint': '#F1E3DB',
          error: '#9B3426',
        },
        // Typography Systems case study only: warm paper, near-black ink and the
        // burgundy sampled from the ONE-X cover. burgundy-light is for small
        // accent text on the dark sections only.
        type: {
          paper: '#F4F0E8',
          band: '#EAE3D7',
          white: '#FFFFFF',
          text: '#1A1716',
          muted: '#5C544E',
          rule: '#D2C9BB',
          ink: '#121212',
          raised: '#1E1B1A',
          'rule-dark': '#3A3431',
          'muted-dark': '#BDB4AB',
          burgundy: '#7D1C24',
          'burgundy-dark': '#64151C',
          'burgundy-light': '#E5A3A9',
        },
        bg: '#F5F3EE',
        // Cobalt Blue brand colours: the single accent family.
        cobalt: { DEFAULT: '#234CC7', soft: '#DEE6FA', deep: '#19399D' },
        ink: {
          DEFAULT: '#17191E',
          soft: '#1F2229',
          muted: '#3A3D45',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          raised: '#F2F2F0',
          overlay: '#EBEBEA',
        },
        accent: {
          DEFAULT: '#234CC7',
          dim: '#19399D',
          highlight: '#DEE6FA',
        },
        // Homepage hero workspace: the work surface under the composition.
        desk: {
          DEFAULT: '#EDEBE6',
          line: '#DEDBD3',
          dot: '#C9C6BE',
        },
        // Wireframe greys inside the service illustrations (sketch state).
        sketch: {
          DEFAULT: '#E6E3DC',
          line: '#CFCBC2',
        },
        // About page only: the warm paper of Backwater Journal's App Store frames,
        // so its showcase band blends into the screenshots.
        backwater: {
          paper: '#F2EBD9',
          edge: '#E3D9C0',
          // Homepage featured presentation: the app's own palette
          // (src/data/backwater.ts: Paper, Forest, Ink, Brass).
          stage: '#F4F1EA',
          line: '#E2DCCB',
          forest: '#20382F',
          'forest-dim': '#172A23',
          ink: '#1F2A24',
          brass: '#D9A441',
        },
        // Soft Cobalt tints (token name kept from the earlier lavender): the footer panel and its
        // divider. The contact composition (src/lib/designStack.ts) uses DEFAULT.
        lavender: {
          DEFAULT: '#DEE6FA',
          mid: '#B7C6EE',
          soft: '#E9EEFB',
          line: '#CBD6F2',
        },
        text: {
          primary: '#17191E',
          // Brand secondary (#6D7079) is 4.46:1 on the page, just under AA for
          // small text: it is used for large type (`tone`) and the logotype.
          // Small text uses these two slightly darker steps of the same hue.
          secondary: '#52555E',
          tone: '#6D7079',
          // AA for small text: 4.97:1 on the page background, 4.5:1 on the
          // lavender footer (was #9A9A9A, 2.6:1). Same grey the gradient
          // headlines end on.
          muted: '#63666F',
        },
      },
      letterSpacing: {
        tightest: '-0.04em',
      },
      animation: {
        'fade-up': 'fadeUp 0.6s ease forwards',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        zoomIn: {
          from: { opacity: '0', transform: 'scale(0.97)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
}
