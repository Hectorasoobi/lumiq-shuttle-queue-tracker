import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import Svg, { Circle, G, Text as SvgText } from 'react-native-svg';
import Colors from '../../constants/Colors';
import { useAppContext } from '../../src/context/AppContext';

const C = Colors.light;

export default function AnalyticsScreen() {
  const insets = useSafeAreaInsets();
  const { estimatedQueue, confidenceScore, sensors, historicData, currentStop } = useAppContext();

  // Confidence Circular Math
  const radius = 50;
  const strokeWidth = 12;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (confidenceScore / 100) * circumference;

  const confColor =
    confidenceScore >= 80 ? C.densityVLow : confidenceScore >= 50 ? C.densityMed : C.densityVHigh;

  // Source weights & bars
  const sources = [
    { name: 'Camera', icon: 'videocam' as const, weight: '45%', value: sensors.camera, color: C.primary },
    { name: 'Sensor', icon: 'sensors' as const, weight: '35%', value: sensors.sensor, color: '#64748B' },
    { name: 'Feedback', icon: 'group' as const, weight: '20%', value: sensors.feedback, color: C.accent },
  ];

  // History
  const history = historicData.find(
    d => d.stop === currentStop && d.time === '08:00 - 10:00' && d.day === 'Weekday'
  );
  const histAvg = history ? history.avg : 20;
  const diff = estimatedQueue - histAvg;
  const pctDiff = histAvg > 0 ? Math.round((Math.abs(diff) / histAvg) * 100) : 0;

  const relevantHistory = historicData.filter(d => d.stop === currentStop);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Header ── */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.headerTitle}>Analytics</Text>
        <Text style={styles.headerSub}>AI confidence & historical insights</Text>
      </View>

      {/* ── Confidence Section ── */}
      <View style={styles.section}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Confidence Level</Text>

          <View style={styles.confCenter}>
            <Svg width="140" height="140" viewBox="0 0 140 140">
              <G rotation="-90" origin="70, 70">
                <Circle
                  cx="70" cy="70" r={radius}
                  stroke={C.border} strokeWidth={strokeWidth}
                  fill="transparent"
                />
                <Circle
                  cx="70" cy="70" r={radius}
                  stroke={confColor} strokeWidth={strokeWidth}
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </G>
              <SvgText
                x="70" y="75"
                textAnchor="middle"
                fontSize="28"
                fontWeight="bold"
                fill={C.primary}
              >
                {confidenceScore}%
              </SvgText>
            </Svg>
          </View>

          <View style={[styles.confHint, { borderLeftColor: confColor }]}>
            <Text style={styles.confHintText}>
              {confidenceScore >= 80
                ? 'High confidence — all data sources are closely aligned.'
                : confidenceScore >= 50
                ? 'Moderate confidence — some discrepancy between sources.'
                : 'Low confidence — sensors and user feedback strongly disagree.'}
            </Text>
          </View>
        </View>
      </View>

      {/* ── Source Breakdown ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Source Breakdown</Text>
        <Text style={styles.sectionSub}>
          Weighted formula: (Camera×0.45) + (Sensor×0.35) + (Feedback×0.20)
        </Text>

        {sources.map(src => (
          <View key={src.name} style={styles.sourceCard}>
            <View style={styles.sourceTop}>
              <View style={styles.sourceLeft}>
                <View style={[styles.sourceIcon, { backgroundColor: src.color + '15' }]}>
                  <MaterialIcons name={src.icon} size={20} color={src.color} />
                </View>
                <View>
                  <Text style={styles.sourceName}>{src.name}</Text>
                  <Text style={styles.sourceWeight}>{src.weight} weight</Text>
                </View>
              </View>
              <Text style={styles.sourceValue}>{src.value}</Text>
            </View>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  { width: `${Math.min(100, (src.value / 80) * 100)}%`, backgroundColor: src.color },
                ]}
              />
            </View>
          </View>
        ))}
      </View>

      {/* ── Historical Comparison ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Historical Comparison</Text>
        <View style={styles.card}>
          <View style={styles.compRow}>
            <View style={styles.compBlock}>
              <Text style={styles.compLabel}>Historic Avg</Text>
              <Text style={styles.compBigVal}>{histAvg}</Text>
            </View>
            <View style={styles.compDivider} />
            <View style={styles.compBlock}>
              <Text style={styles.compLabel}>Current</Text>
              <Text style={styles.compBigVal}>{estimatedQueue}</Text>
            </View>
            <View style={styles.compDivider} />
            <View style={styles.compBlock}>
              <Text style={styles.compLabel}>Difference</Text>
              <View
                style={[
                  styles.diffBadge,
                  {
                    backgroundColor:
                      diff > 5 ? '#FED7D7' : diff < -5 ? '#C6F6D5' : '#FEFCBF',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.diffText,
                    {
                      color:
                        diff > 5 ? '#742A2A' : diff < -5 ? '#22543D' : '#744210',
                    },
                  ]}
                >
                  {diff > 5 ? `↑ +${pctDiff}%` : diff < -5 ? `↓ -${pctDiff}%` : '≈ Similar'}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* ── Historical Heatmap ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Queue Density Heatmap</Text>
        <Text style={styles.sectionSub}>Average density by hour for {currentStop}</Text>
        <View style={styles.card}>
          <View style={styles.heatmapWrap}>
            {[8, 10, 12, 14, 16, 18].map(hour => {
              // Simulated values based on hour
              let val = 20;
              if (hour === 8) val = 55;
              else if (hour === 12) val = 40;
              else if (hour === 16) val = 35;
              else if (hour === 18) val = 45;
              
              const heightPct = `${Math.min(100, (val / 60) * 100)}%`;
              return (
                <View key={hour} style={styles.heatCol}>
                  <View style={styles.heatBarBg}>
                    <View style={[styles.heatBarFill, { height: heightPct as any, backgroundColor: val > 45 ? C.densityVHigh : val > 30 ? C.densityHigh : C.primary }]} />
                  </View>
                  <Text style={styles.heatTime}>{hour}:00</Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* ── History Table ── */}
      {relevantHistory.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Historic Records — {currentStop}</Text>
          <View style={styles.card}>
            <View style={styles.tableHeader}>
              <Text style={[styles.th, { flex: 2 }]}>Time</Text>
              <Text style={[styles.th, { flex: 1 }]}>Day</Text>
              <Text style={[styles.th, { flex: 1, textAlign: 'right' }]}>Avg</Text>
            </View>
            {relevantHistory.map((d, i) => (
              <View key={i} style={[styles.tableRow, i % 2 === 0 && styles.tableRowAlt]}>
                <Text style={[styles.td, { flex: 2 }]}>{d.time}</Text>
                <Text style={[styles.td, { flex: 1 }]}>{d.day}</Text>
                <Text style={[styles.td, { flex: 1, textAlign: 'right', fontWeight: '700' }]}>
                  {d.avg}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },

  // ── Header ──
  header: {
    paddingHorizontal: 24,
    paddingBottom: 20,
    backgroundColor: C.background,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: C.primary,
  },
  headerSub: {
    fontSize: 14,
    color: C.muted,
    marginTop: 4,
  },

  // ── Sections ──
  section: { marginTop: 8, paddingHorizontal: 20, marginBottom: 12 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: C.primary,
    marginBottom: 6,
  },
  sectionSub: {
    fontSize: 12,
    color: C.muted,
    marginBottom: 14,
    fontStyle: 'italic',
  },

  // ── Card ──
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: C.primary,
    marginBottom: 16,
    textAlign: 'center',
  },

  // ── Confidence ──
  confCenter: { alignItems: 'center', marginBottom: 16 },
  confHint: {
    borderLeftWidth: 4,
    paddingLeft: 12,
    paddingVertical: 8,
    backgroundColor: C.background,
    borderRadius: 8,
  },
  confHintText: {
    fontSize: 13,
    color: C.muted,
    fontStyle: 'italic',
    lineHeight: 20,
  },

  // ── Source Cards ──
  sourceCard: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  sourceTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sourceLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sourceIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sourceName: { fontSize: 14, fontWeight: '700', color: C.text },
  sourceWeight: { fontSize: 11, color: C.muted, fontWeight: '500', marginTop: 2 },
  sourceValue: { fontSize: 24, fontWeight: '800', color: C.primary },
  barTrack: {
    height: 6,
    backgroundColor: C.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 3 },

  // ── Comparison ──
  compRow: { flexDirection: 'row', alignItems: 'center' },
  compBlock: { flex: 1, alignItems: 'center' },
  compLabel: { fontSize: 10, fontWeight: '700', color: C.muted, textTransform: 'uppercase', marginBottom: 6 },
  compBigVal: { fontSize: 28, fontWeight: '800', color: C.primary },
  compDivider: { width: 1, height: 40, backgroundColor: C.border },
  diffBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  diffText: { fontSize: 13, fontWeight: '700' },

  // ── Heatmap ──
  heatmapWrap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
    paddingTop: 20,
  },
  heatCol: {
    alignItems: 'center',
    flex: 1,
  },
  heatBarBg: {
    width: 20,
    height: 100,
    backgroundColor: C.border,
    borderRadius: 10,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    marginBottom: 8,
  },
  heatBarFill: {
    width: '100%',
    borderRadius: 10,
  },
  heatTime: {
    fontSize: 10,
    fontWeight: '600',
    color: C.muted,
  },

  // ── Table ──
  tableHeader: {
    flexDirection: 'row',
    paddingBottom: 10,
    borderBottomWidth: 2,
    borderBottomColor: C.border,
    marginBottom: 4,
  },
  th: { fontSize: 11, fontWeight: '700', color: C.muted, textTransform: 'uppercase' },
  tableRow: { flexDirection: 'row', paddingVertical: 12 },
  tableRowAlt: { backgroundColor: '#FAFBFC', marginHorizontal: -20, paddingHorizontal: 20, borderRadius: 8 },
  td: { fontSize: 14, color: C.text, fontWeight: '500' },
});
