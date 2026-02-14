import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { advancedTheme } from '../advancedTheme';

interface Props {
    children: React.ReactNode;
    style?: ViewStyle;
    variant?: 'raised' | 'pressed';
    intensity?: 'subtle' | 'normal' | 'strong';
}

export default function NeumorphicCard({
    children,
    style,
    variant = 'raised',
    intensity = 'normal'
}: Props): React.JSX.Element {
    const intensityMap = {
        subtle: 0.5,
        normal: 1,
        strong: 1.5,
    };

    const multiplier = intensityMap[intensity];

    const raisedStyle = variant === 'raised' ? styles.raised : styles.pressed;

    return (
        <View style={[styles.container, raisedStyle, { ...style as object }]}>
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: advancedTheme.neomorphism.light.background,
        borderRadius: advancedTheme.radius.md,
        padding: advancedTheme.spacing[4],
    },
    raised: {
        ...advancedTheme.premiumShadows.large,
    },
    pressed: {
        shadowColor: advancedTheme.neomorphism.light.shadow1,
        shadowOffset: { width: -4, height: -4 },
        shadowOpacity: 0.6,
        shadowRadius: 8,
        elevation: -2,
    },
});
