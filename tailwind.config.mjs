/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,mdx,ts}'],
  theme: {
    extend: {
      colors: {
        night: '#0D131A',
        slate: '#1A2129',
        charcoal: '#323B44',
        canal: '#2A4349',
        sand: '#C5A87C',
        gold: '#D4AF37',
        // Sand-gold darkened until it passes WCAG AA as text on pearl.
        bronze: '#7A5F35',
        pearl: '#FBF9F5',
        alabaster: '#F4F0E6',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond Variable"', 'Garamond', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        hero: ['clamp(3rem, 1.6rem + 5.6vw, 7.25rem)', { lineHeight: '0.94', letterSpacing: '-0.025em' }],
        title: ['clamp(2.35rem, 1.6rem + 2.9vw, 4.5rem)', { lineHeight: '1.02', letterSpacing: '-0.018em' }],
        heading: ['clamp(1.7rem, 1.4rem + 1.1vw, 2.4rem)', { lineHeight: '1.12', letterSpacing: '-0.01em' }],
        lede: ['clamp(1.4rem, 1.2rem + 0.8vw, 1.95rem)', { lineHeight: '1.36' }],
        figure: ['clamp(2.6rem, 1.8rem + 3vw, 4.75rem)', { lineHeight: '1', letterSpacing: '-0.025em' }],
      },
      spacing: { section: 'clamp(5rem, 3rem + 7vw, 10rem)', gutter: 'clamp(1.25rem, 0.4rem + 3.6vw, 4.5rem)' },
      maxWidth: { page: '100rem', measure: '38rem' },
    },
  },
};
