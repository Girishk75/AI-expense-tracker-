import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Canvas, Path, Skia } from '@shopify/react-native-skia';
import { useSharedValue, withTiming, useDerivedValue } from 'react-native-reanimated';
import { CategoryStat } from '@/types';
import { formatAmount } from '@/constants/currencies';

type PieChartProps = {
  segments: CategoryStat[];
  size?: number;
  currencyCode: string;
  totalExpenses: number;
};

export function PieChart({ segments, size = 200, currencyCode, totalExpenses }: PieChartProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    progress.value = withTiming(1, { duration: 800 });
  }, [segments.length]);

  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 12;
  const innerRadius = radius * 0.55;

  // Calculate angles from segments
  const total = segments.reduce((s, seg) => s + seg.amount, 0);
  let startAngle = -Math.PI / 2;
  const arcs = segments.map((seg) => {
    const sweep = total > 0 ? (seg.amount / total) * Math.PI * 2 : 0;
    const arc = { startAngle, sweep, color: seg.categoryColor };
    startAngle += sweep;
    return arc;
  });

  function buildPath(startAng: number, sweep: number): string {
    const endAng = startAng + sweep;
    const x1 = cx + radius * Math.cos(startAng);
    const y1 = cy + radius * Math.sin(startAng);
    const x2 = cx + radius * Math.cos(endAng);
    const y2 = cy + radius * Math.sin(endAng);
    const ix1 = cx + innerRadius * Math.cos(endAng);
    const iy1 = cy + innerRadius * Math.sin(endAng);
    const ix2 = cx + innerRadius * Math.cos(startAng);
    const iy2 = cy + innerRadius * Math.sin(startAng);
    const largeArc = sweep > Math.PI ? 1 : 0;
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${ix2} ${iy2} Z`;
  }

  if (segments.length === 0) {
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        <View style={[styles.emptyCircle, { width: size, height: size, borderRadius: size / 2 }]} />
        <View style={styles.centerLabel}>
          <Text style={styles.emptyText}>No expenses</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <View style={{ position: 'relative', width: size, height: size }}>
        <Canvas style={{ width: size, height: size }}>
          {arcs.map((arc, i) => {
            const path = Skia.Path.MakeFromSVGString(buildPath(arc.startAngle, arc.sweep));
            if (!path) return null;
            return (
              <Path key={i} path={path} color={arc.color} style="fill" />
            );
          })}
        </Canvas>
        <View style={[styles.centerLabel, { width: size, height: size }]}>
          <Text style={styles.totalLabel}>{formatAmount(totalExpenses, currencyCode)}</Text>
          <Text style={styles.totalSub}>this month</Text>
        </View>
      </View>

      <View style={styles.legend}>
        {segments.map((seg) => (
          <View key={seg.categoryId} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: seg.categoryColor }]} />
            <Text style={styles.legendLabel}>{seg.categoryName}</Text>
            <Text style={styles.legendPct}>{seg.percentage.toFixed(0)}%</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', gap: 16 },
  container: { alignItems: 'center', justifyContent: 'center' },
  emptyCircle: { borderWidth: 20, borderColor: '#e2e8f0', position: 'absolute' },
  centerLabel: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  totalLabel: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
  totalSub: { fontSize: 12, color: '#64748b' },
  emptyText: { fontSize: 14, color: '#94a3b8' },
  legend: { width: '100%', gap: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { flex: 1, fontSize: 13, color: '#334155' },
  legendPct: { fontSize: 13, fontWeight: '600', color: '#0f172a' },
});
