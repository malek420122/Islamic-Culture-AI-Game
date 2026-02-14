import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { theme } from '../theme';

interface Props {
    children: React.ReactNode;
    intensity?: number;
    tint?: 'light' | 'dark' | 'default';
    style?: ViewStyle;
    borderGradient?: boolean;
}

export default function GlassCard({
    children,
    intensity = 20,
    tint = 'light',
    style,
    borderGradient = false,
}: Props): React.JSX.Element {
    return (
        <View style={[styles.container, style]}>
            <BlurView
                intensity={intensity}
                tint={tint}
                style={[
                    styles.blurView,
                    borderGradient && styles.borderGradient,
                ]}
            >
                <View style={styles.content}>{children}</View>
            </BlurView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        borderRadius: theme.borderRadius.lg,
        overflow: 'hidden',
        ...theme.shadows.md,
    },
    blurView: {
        borderRadius: theme.borderRadius.lg,
        backgroundColor: theme.colors.glass.light,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    borderGradient: {
        borderColor: 'rgba(27, 94, 32, 0.3)',
        borderWidth: 1.5,
    },
    content: {
        padding: theme.spacing.md,
    },
});
