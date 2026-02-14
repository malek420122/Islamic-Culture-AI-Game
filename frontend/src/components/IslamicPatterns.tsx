import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { theme } from '../theme';

// ─── Islamic Geometric Border ────────────────────────────────
// A decorative top/bottom border using Unicode geometric shapes
interface IslamicBorderProps {
  color?: string;
  style?: any;
}

export const IslamicBorder: React.FC<IslamicBorderProps> = ({
  color = theme.colors.accent,
  style,
}) => (
  <View style={[styles.borderRow, style]}>
    <View style={[styles.borderLine, { backgroundColor: color + '30' }]} />
    <Text style={[styles.borderMotif, { color }]}>◆ ✦ ◆</Text>
    <View style={[styles.borderLine, { backgroundColor: color + '30' }]} />
  </View>
);

// ─── Islamic Section Header ──────────────────────────────────
interface SectionHeaderProps {
  title: string;
  color?: string;
}

export const IslamicSectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  color = theme.colors.accent,
}) => (
  <View style={styles.sectionHeader}>
    <Text style={[styles.sectionMotifLeft, { color: color + '60' }]}>✦</Text>
    <Text style={[styles.sectionTitle, { color }]}>{title}</Text>
    <Text style={[styles.sectionMotifRight, { color: color + '60' }]}>✦</Text>
  </View>
);

// ─── Islamic Frame Corners ───────────────────────────────────
// Decorative corner ornaments for cards/frames
interface IslamicFrameProps {
  children: React.ReactNode;
  color?: string;
  style?: any;
}

export const IslamicFrame: React.FC<IslamicFrameProps> = ({
  children,
  color = theme.colors.accent + '40',
  style,
}) => (
  <View style={[styles.frame, style]}>
    {/* Corner ornaments */}
    <Text style={[styles.cornerTL, { color }]}>╔</Text>
    <Text style={[styles.cornerTR, { color }]}>╗</Text>
    <Text style={[styles.cornerBL, { color }]}>╚</Text>
    <Text style={[styles.cornerBR, { color }]}>╝</Text>
    {children}
  </View>
);

// ─── Bismillah Header ────────────────────────────────────────
interface BismillahProps {
  size?: 'small' | 'medium' | 'large';
  color?: string;
}

export const BismillahHeader: React.FC<BismillahProps> = ({
  size = 'medium',
  color = theme.colors.text.gold,
}) => {
  const fontSize = size === 'small' ? 12 : size === 'medium' ? 16 : 20;
  return (
    <View style={styles.bismillahContainer}>
      <Text style={[styles.bismillahText, { fontSize, color }]}>
        {theme.islamic.bismillah}
      </Text>
      <View style={styles.bismillahDecor}>
        <View style={[styles.bismillahLine, { backgroundColor: color + '30' }]} />
        <Text style={[styles.bismillahStar, { color: color + '60' }]}>✦</Text>
        <View style={[styles.bismillahLine, { backgroundColor: color + '30' }]} />
      </View>
    </View>
  );
};

// ─── Gold Divider ────────────────────────────────────────────
export const GoldDivider: React.FC<{ style?: any }> = ({ style }) => (
  <View style={[styles.goldDividerRow, style]}>
    <View style={styles.goldDividerLine} />
    <Text style={styles.goldDividerDiamond}>◇</Text>
    <View style={styles.goldDividerLine} />
  </View>
);

// ─── Islamic Badge ──────────────────────────────────────────
interface IslamicBadgeProps {
  icon: string;
  label?: string;
  color?: string;
  size?: number;
}

export const IslamicBadge: React.FC<IslamicBadgeProps> = ({
  icon,
  label,
  color = theme.colors.accent,
  size = 44,
}) => (
  <View style={styles.badgeWrap}>
    <View style={[styles.badgeOuter, { width: size, height: size, borderRadius: size / 2, borderColor: color + '40' }]}>
      <View style={[styles.badgeInner, { width: size - 6, height: size - 6, borderRadius: (size - 6) / 2, backgroundColor: color + '15' }]}>
        <Text style={{ fontSize: size * 0.45 }}>{icon}</Text>
      </View>
    </View>
    {label && <Text style={[styles.badgeLabel, { color: color + '90' }]}>{label}</Text>}
  </View>
);

const styles = StyleSheet.create({
  // Border
  borderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  borderLine: {
    flex: 1,
    height: 1,
  },
  borderMotif: {
    marginHorizontal: 10,
    fontSize: 10,
    letterSpacing: 4,
  },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  sectionMotifLeft: {
    fontSize: 8,
  },
  sectionMotifRight: {
    fontSize: 8,
  },

  // Frame
  frame: {
    position: 'relative',
    padding: 4,
  },
  cornerTL: { position: 'absolute', top: 0, left: 2, fontSize: 14, opacity: 0.4 },
  cornerTR: { position: 'absolute', top: 0, right: 2, fontSize: 14, opacity: 0.4 },
  cornerBL: { position: 'absolute', bottom: 0, left: 2, fontSize: 14, opacity: 0.4 },
  cornerBR: { position: 'absolute', bottom: 0, right: 2, fontSize: 14, opacity: 0.4 },

  // Bismillah
  bismillahContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  bismillahText: {
    fontWeight: '600',
    textAlign: 'center',
  },
  bismillahDecor: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    width: '60%',
  },
  bismillahLine: {
    flex: 1,
    height: 1,
  },
  bismillahStar: {
    marginHorizontal: 8,
    fontSize: 8,
  },

  // Gold Divider
  goldDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  goldDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(201,168,76,0.2)',
  },
  goldDividerDiamond: {
    marginHorizontal: 10,
    fontSize: 10,
    color: 'rgba(201,168,76,0.5)',
  },

  // Badge
  badgeWrap: {
    alignItems: 'center',
  },
  badgeOuter: {
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeInner: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeLabel: {
    fontSize: 9,
    fontWeight: '700',
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});
