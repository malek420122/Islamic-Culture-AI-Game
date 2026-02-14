import React, { useRef, useEffect } from 'react';
import { TouchableOpacity, StyleSheet, Animated, View, Platform } from 'react-native';
import { Text } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { theme } from '../theme';
import { triggerHaptic } from '../utils/haptics';

interface Props {
  name: string;
  icon: string;
  color: string;
  isSelected: boolean;
  onPress: () => void;
  questionCount?: number;
}

export default function CategoryCard({
  name,
  icon,
  color,
  isSelected,
  onPress,
  questionCount,
}: Props): React.JSX.Element {
  const scaleAnim = useRef(new Animated.Value(isSelected ? 1.05 : 1)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacityAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, []);

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: isSelected ? 1.05 : 1,
      tension: 60,
      friction: 6,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [isSelected]);

  const handlePressIn = () => {
    triggerHaptic('light'); // Immediate feedback
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: Platform.OS !== 'web',
      tension: 100,
      friction: 5,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: isSelected ? 1.05 : 1,
      tension: 60,
      friction: 6,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
    onPress();
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ scale: scaleAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      <TouchableOpacity
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
        style={styles.touchable}
      >
        <BlurView intensity={isSelected ? 40 : 20} tint="dark" style={[
          styles.card,
          isSelected && { borderColor: color, borderWidth: 2 }
        ]}>
          <LinearGradient
            colors={isSelected ? [color + '40', color + '20'] : ['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradient}
          >
            <View style={[styles.iconContainer, { backgroundColor: isSelected ? color + '30' : 'rgba(255,255,255,0.05)' }]}>
              <Text style={styles.icon}>{icon}</Text>
            </View>

            <View style={styles.content}>
              <Text style={[styles.name, isSelected && { color: '#fff' }]}>{name}</Text>
              {questionCount !== undefined && (
                <Text style={styles.count}>{questionCount} Questions</Text>
              )}
            </View>

            {isSelected && (
              <LinearGradient
                colors={[color, color]}
                style={styles.indicator}
              />
            )}
          </LinearGradient>
        </BlurView>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 10,
    width: '100%',
  },
  touchable: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.15)',
    overflow: 'hidden',
  },
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    minHeight: 60,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 20,
  },
  content: {
    flex: 1,
  },
  name: {
    fontSize: 14,
    fontWeight: '800',
    color: 'rgba(244,241,235,0.7)',
    letterSpacing: 0.3,
  },
  count: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.4)',
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  indicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginLeft: 10,
  },
});
