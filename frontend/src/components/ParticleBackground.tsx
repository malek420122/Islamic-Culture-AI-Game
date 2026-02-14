import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions, Platform } from 'react-native';

const { width, height } = Dimensions.get('window');

interface Particle {
    id: number;
    x: Animated.Value;
    y: Animated.Value;
    size: number;
    opacity: Animated.Value;
}

export const ParticleBackground: React.FC = () => {
    const particles = useRef<Particle[]>([]).current;
    const numParticles = 20;

    useEffect(() => {
        // Initialize particles
        for (let i = 0; i < numParticles; i++) {
            particles[i] = {
                id: i,
                x: new Animated.Value(Math.random() * width),
                y: new Animated.Value(Math.random() * height),
                size: Math.random() * 4 + 2,
                opacity: new Animated.Value(Math.random() * 0.3 + 0.1),
            };
            animateParticle(i);
        }
    }, []);

    const animateParticle = (index: number) => {
        const p = particles[index];

        Animated.loop(
            Animated.sequence([
                Animated.parallel([
                    Animated.timing(p.x, {
                        toValue: Math.random() * width,
                        duration: 10000 + Math.random() * 20000,
                        useNativeDriver: Platform.OS !== 'web',
                    }),
                    Animated.timing(p.y, {
                        toValue: Math.random() * height,
                        duration: 10000 + Math.random() * 20000,
                        useNativeDriver: Platform.OS !== 'web',
                    }),
                    Animated.sequence([
                        Animated.timing(p.opacity, {
                            toValue: 0.5,
                            duration: 5000,
                            useNativeDriver: Platform.OS !== 'web',
                        }),
                        Animated.timing(p.opacity, {
                            toValue: 0.1,
                            duration: 5000,
                            useNativeDriver: Platform.OS !== 'web',
                        }),
                    ]),
                ]),
            ])
        ).start();
    };

    return (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
            {particles.map((p) => (
                <Animated.View
                    key={p.id}
                    style={[
                        styles.particle,
                        {
                            opacity: p.opacity,
                            transform: [
                                { translateX: p.x },
                                { translateY: p.y },
                            ],
                        },
                    ]}
                >
                    <View
                        style={{
                            width: p.size,
                            height: p.size,
                            borderRadius: p.size / 2,
                            backgroundColor: '#fff',
                        }}
                    />
                </Animated.View>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    particle: {
        position: 'absolute',
    },
});
