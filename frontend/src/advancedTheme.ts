// Islamic-Inspired Advanced Theme Configuration

import { Platform } from 'react-native';

export const advancedTheme = {
    // Islamic art-inspired multi-stop gradients
    meshGradients: {
        aurora: ['#0D7377', '#14919B', '#C9A84C', '#2C6E9F'] as const,
        sunset: ['#B85C38', '#E08D53', '#C9A84C', '#0C1B2A'] as const,
        ocean: ['#1B4F72', '#2E86C1', '#14919B', '#0B6B73'] as const,
        emerald: ['#0B5345', '#0D5F4E', '#148F77', '#0C1B2A'] as const,
        royal: ['#2C1654', '#4A1A6B', '#6C3483', '#0C1B2A'] as const,
        gold: ['#8B6914', '#C9A84C', '#E8D282', '#926F34'] as const,
        cosmos: ['#071422', '#0C1B2A', '#132D46', '#071422'] as const,
        midnight: ['#050E1A', '#0C1B2A', '#132D46', '#050E1A'] as const,
        deepEmerald: ['#062A22', '#0B5345', '#0D7377', '#062A22'] as const,
    },

    // Neumorphism colors
    neomorphism: {
        light: {
            background: '#E0E5EC',
            shadow1: '#A3B1C6',
            shadow2: '#FFFFFF',
        },
        dark: {
            background: '#2E3440',
            shadow1: '#1C1F26',
            shadow2: '#3B4252',
        },
    },

    // Advanced shadows with multiple layers
    premiumShadows: {
        soft: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 2,
            ...(Platform.OS === 'web' ? { boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.08)' } : {}),
        },
        medium: {
            shadowColor: '#0B6B73',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.15,
            shadowRadius: 16,
            elevation: 6,
            ...(Platform.OS === 'web' ? { boxShadow: '0px 8px 16px rgba(11, 107, 115, 0.15)' } : {}),
        },
        large: {
            shadowColor: '#0B6B73',
            shadowOffset: { width: 0, height: 16 },
            shadowOpacity: 0.2,
            shadowRadius: 32,
            elevation: 12,
            ...(Platform.OS === 'web' ? { boxShadow: '0px 16px 32px rgba(11, 107, 115, 0.2)' } : {}),
        },
        glow: (color: string) => ({
            shadowColor: color,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.4,
            shadowRadius: 20,
            elevation: 8,
            ...(Platform.OS === 'web' ? { boxShadow: `0px 0px 20px ${color}66` } : {}),
        }),
        textGlow: {
            textShadowColor: 'rgba(255, 255, 255, 0.5)',
            textShadowOffset: { width: 0, height: 0 },
            textShadowRadius: 10,
            ...(Platform.OS === 'web' ? { textShadow: '0px 0px 10px rgba(255, 255, 255, 0.5)' } : {}),
        },
    },

    // Premium typography with better scale
    typography: {
        fontFamily: {
            regular: 'System',
            heading: 'System',
            mono: 'Courier',
        },
        scale: {
            xs: 11,
            sm: 13,
            base: 15,
            md: 17,
            lg: 20,
            xl: 24,
            xxl: 32,
            xxxl: 42,
            display: 56,
        },
        letterSpacing: {
            tight: -0.5,
            normal: 0,
            wide: 0.5,
            wider: 1,
            widest: 2,
        },
        lineHeight: {
            tight: 1.2,
            snug: 1.4,
            normal: 1.6,
            relaxed: 1.8,
            loose: 2,
        },
    },

    // Sophisticated color palette
    colors: {
        primary: {
            50: '#E0F7F8',
            100: '#B3ECEF',
            200: '#80DFE5',
            300: '#4DD2DB',
            400: '#26C8D3',
            500: '#14919B',
            600: '#0D7377',
            700: '#0B6B73',
            800: '#095A5F',
            900: '#064347',
        },
        accent: {
            50: '#FFF8E7',
            100: '#FFEFC3',
            200: '#FFE59B',
            300: '#F0D78C',
            400: '#E8D282',
            500: '#C9A84C',
            600: '#926F34',
            700: '#8B6914',
            800: '#6D5210',
            900: '#4E3B0B',
        },
        glass: {
            light: 'rgba(255, 255, 255, 0.25)',
            medium: 'rgba(255, 255, 255, 0.15)',
            dark: 'rgba(0, 0, 0, 0.1)',
        },
    },

    // Advanced animations
    animations: {
        spring: {
            gentle: { tension: 40, friction: 10 },
            moderate: { tension: 80, friction: 12 },
            energetic: { tension: 120, friction: 14 },
            bounce: { tension: 200, friction: 10 },
        },
        timing: {
            instant: 100,
            fast: 200,
            base: 300,
            moderate: 400,
            slow: 600,
            verySlow: 800,
            glacial: 1200,
        },
        easing: {
            easeInOut: [0.4, 0, 0.2, 1],
            easeOut: [0, 0, 0.2, 1],
            easeIn: [0.4, 0, 1, 1],
            spring: [0.68, -0.55, 0.265, 1.55],
        },
    },

    // Refined spacing with golden ratio
    spacing: {
        px: 1,
        0.5: 2,
        1: 4,
        2: 8,
        3: 12,
        4: 16,
        5: 20,
        6: 24,
        8: 32,
        10: 40,
        12: 48,
        16: 64,
        20: 80,
        24: 96,
    },

    // Premium border radius
    radius: {
        none: 0,
        sm: 8,
        base: 12,
        md: 16,
        lg: 20,
        xl: 28,
        xxl: 36,
        full: 9999,
    },

    // Background patterns
    patterns: {
        dots: 'radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px)',
        grid: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)',
    },
};

export type AdvancedTheme = typeof advancedTheme;
