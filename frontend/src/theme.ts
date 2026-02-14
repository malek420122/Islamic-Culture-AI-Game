// Islamic Culture Game — Warm Islamic Art-Inspired Theme
// Palette: mosque tilework, illuminated manuscripts, arabesque motifs

export const theme = {
    // ── Islamic-Inspired Gradients ──────────────────────────
    gradients: {
        primary: ['#0D7377', '#14919B', '#0AD4E6'] as const,
        secondary: ['#1A3A5C', '#2C6E9F', '#48A9C5'] as const,
        accent: ['#926F34', '#C9A84C', '#E8D282'] as const,
        gold: ['#8B6914', '#C9A84C', '#F0D78C'] as const,
        sunset: ['#B85C38', '#E08D53', '#F5C77E'] as const,
        emerald: ['#0B5345', '#148F77', '#1ABC9C'] as const,
        royal: ['#4A1A6B', '#6C3483', '#A569BD'] as const,
        ocean: ['#1B4F72', '#2E86C1', '#5DADE2'] as const,
        card: ['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.04)', 'rgba(255,255,255,0.02)'] as const,
    },

    // ── Colors ──────────────────────────────────────────────
    colors: {
        primary: '#14919B',
        primaryLight: '#45B7BF',
        primaryDark: '#0B6B73',
        secondary: '#2C6E9F',
        accent: '#C9A84C',
        gold: '#C9A84C',
        goldLight: '#E8D282',
        error: '#C0392B',
        success: '#1ABC9C',
        warning: '#E67E22',
        info: '#2E86C1',
        background: '#0C1B2A',
        surface: '#132D46',
        surfaceDark: '#071422',
        text: {
            primary: '#F4F1EB',
            secondary: '#8FA3B8',
            disabled: '#3D566E',
            inverse: '#FFFFFF',
            accent: '#14919B',
            gold: '#E8D282',
        },
        glass: {
            light: 'rgba(255,255,255,0.08)',
            dark: 'rgba(0,0,0,0.35)',
            accent: 'rgba(20,145,155,0.15)',
            gold: 'rgba(201,168,76,0.12)',
        },
        border: 'rgba(201,168,76,0.15)',
        borderLight: 'rgba(255,255,255,0.08)',
    },

    // ── Typography ──────────────────────────────────────────
    typography: {
        fontSizes: {
            xs: 11,
            sm: 13,
            md: 15,
            lg: 18,
            xl: 22,
            xxl: 28,
            xxxl: 36,
        },
        fontWeights: {
            regular: '400' as const,
            medium: '500' as const,
            semibold: '600' as const,
            bold: '700' as const,
            extrabold: '800' as const,
            black: '900' as const,
        },
    },

    // ── Spacing ──────────────────────────────────────────
    spacing: { xs: 4, sm: 8, md: 14, lg: 20, xl: 28, xxl: 40 },

    // ── Border Radius ────────────────────────────────────
    borderRadius: { sm: 8, md: 12, lg: 18, xl: 26, full: 9999 },

    // ── Shadows (warm teal-tinted) ──────────────────────
    shadows: {
        sm: { shadowColor: '#0B3D3E', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4, elevation: 2 },
        md: { shadowColor: '#0B3D3E', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.2, shadowRadius: 12, elevation: 6 },
        lg: { shadowColor: '#0B3D3E', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.25, shadowRadius: 24, elevation: 12 },
        xl: { shadowColor: '#0B3D3E', shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.3, shadowRadius: 40, elevation: 20 },
        gold: { shadowColor: '#C9A84C', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6 },
    },

    // ── Animations ──────────────────────────────────────
    animations: {
        timing: { fast: 200, normal: 300, slow: 500, verySlow: 800 },
        easing: { easeIn: 'ease-in', easeOut: 'ease-out', easeInOut: 'ease-in-out', spring: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)' },
    },

    // ── Glass-morphism ──────────────────────────────────
    glass: { blur: 12, opacity: 0.6, borderOpacity: 0.15 },

    // ── Islamic Decorative Constants ────────────────────
    islamic: {
        bismillah: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ',
        star: '✦',
        decorSeparator: '◈ ◇ ◈',
        motifs: { star: '✦', crescent: '☪', lantern: '🏮', mosque: '🕌', quran: '📖', lamp: '🪔', geometric: '◆' },
    },
};

export type Theme = typeof theme;
