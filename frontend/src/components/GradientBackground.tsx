import React from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';

interface Props {
    variant?: 'primary' | 'secondary' | 'accent' | 'gold' | 'sunset' | 'ocean' | 'emerald' | 'royal';
    style?: ViewStyle;
    children?: React.ReactNode;
}

export default function GradientBackground({
    variant = 'primary',
    style,
    children,
}: Props): React.JSX.Element {
    const colors = theme.gradients[variant];

    return (
        <LinearGradient
            colors={[...colors] as [string, string, ...string[]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.gradient, style]}
        >
            {children}
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    gradient: {
        flex: 1,
    },
});
