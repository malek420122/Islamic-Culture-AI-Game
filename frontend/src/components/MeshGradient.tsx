import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { advancedTheme } from '../advancedTheme';

interface Props {
    variant?: 'aurora' | 'sunset' | 'ocean' | 'emerald' | 'royal' | 'gold' | 'cosmos' | 'midnight' | 'deepEmerald';
    animate?: boolean;
    children?: React.ReactNode;
}

export const MeshGradient: React.FC<Props> = ({
    variant = 'midnight',
    animate = false,
    children
}) => {
    const colorIndex = useRef(new Animated.Value(0)).current;
    const colors = advancedTheme.meshGradients[variant];

    useEffect(() => {
        if (animate) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(colorIndex, {
                        toValue: 1,
                        duration: advancedTheme.animations.timing.glacial,
                        useNativeDriver: false,
                    }),
                    Animated.timing(colorIndex, {
                        toValue: 0,
                        duration: advancedTheme.animations.timing.glacial,
                        useNativeDriver: false,
                    }),
                ])
            ).start();
        }
    }, [animate, colorIndex]);

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={[...colors] as [string, string, ...string[]]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.gradient}
            />
            <View style={styles.overlay} />
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
    },
    gradient: {
        ...StyleSheet.absoluteFillObject,
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.02)',
    },
});
