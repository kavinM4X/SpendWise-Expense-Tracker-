/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary green palette tokens — SHORT names for easy class use
        bgmain:  '#0A1F1C',   // bg-bgmain  — page background
        card:    '#0D3A35',   // bg-card    — card surfaces
        card2:   '#276152',   // bg-card2   — secondary cards, gradients
        sage:    '#B1B7AB',   // text-sage  — muted/border/secondary text
        cream:   '#FBF6F0',   // text-cream — primary text
        muted:   '#6E7A72',   // text-muted — subtext
        // Semantic colors (unchanged)
        success: '#34d399',
        danger:  '#f43f5e',
        warning: '#f97316',
        // Legacy aliases kept so old classes don't break silently
        spendwiseBg:    '#0A1F1C',
        spendwiseCard:  '#0D3A35',
        spendwiseCard2: '#276152',
        accentSage:     '#B1B7AB',
        greenAccent:    '#34d399',
        redAccent:      '#f43f5e',
        orangeAccent:   '#f97316',
        textPrimary:    '#FBF6F0',
        textSecondary:  '#B1B7AB',
        textMuted:      '#6E7A72',
      },
      fontFamily: {
        syne:   ['Syne', 'sans-serif'],
        dmsans: ['"DM Sans"', 'sans-serif'],
      },
      boxShadow: {
        // All glows use deep green tones — zero purple
        glow:       '0 8px 40px rgba(13, 58, 53, 0.45)',
        glowLarge:  '0 12px 50px rgba(13, 58, 53, 0.65)',
        glowAccent: '0 4px 20px rgba(39, 97, 82, 0.40)',
        glowSage:   '0 4px 20px rgba(177, 183, 171, 0.20)',
      },
      borderColor: {
        DEFAULT: 'rgba(177,183,171,0.25)',
        sage:    'rgba(177,183,171,0.25)',
        card:    'rgba(177,183,171,0.15)',
      },
    },
  },
  plugins: [],
}
