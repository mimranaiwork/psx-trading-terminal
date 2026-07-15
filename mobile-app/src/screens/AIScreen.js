import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import { COLORS } from '../styles/theme';

export default function AIScreen() {
  const ai = useSelector(s => s.ai);
  const signalColor = ai.signal === 'BUY' ? COLORS.green : ai.signal === 'SELL' ? COLORS.red : COLORS.warning;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 12, gap: 12 }}>
      {/* Signal Card */}
      <View style={[styles.signalCard, { borderColor: signalColor + '50', backgroundColor: signalColor + '10' }]}>
        <Text style={styles.signalCardLabel}>ENSEMBLE SIGNAL</Text>
        <Text style={[styles.signalText, { color: signalColor }]}>{ai.signal}</Text>
        <Text style={[styles.confText, { color: signalColor }]}>{ai.confidence}% Confidence</Text>
      </View>

      {/* Model Breakdown */}
      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>MODEL BREAKDOWN</Text>
        {[
          { label: 'ML Model (LSTM)', val: ai.mlScore, color: COLORS.green, desc: 'XGBoost + LSTM Hybrid' },
          { label: 'RL Agent (PPO)', val: ai.rlScore, color: COLORS.blue, desc: 'Proximal Policy Optimization' },
          { label: 'Momentum Strategy', val: ai.momentumScore, color: COLORS.warning, desc: 'Trend Following' },
        ].map(({ label, val, color, desc }) => (
          <View key={label} style={styles.modelRow}>
            <View style={styles.modelHeader}>
              <Text style={[styles.modelLabel, { color }]}>{label}</Text>
              <Text style={[styles.modelVal, { color }]}>{val}%</Text>
            </View>
            <Text style={styles.modelDesc}>{desc}</Text>
            <View style={styles.barBg}>
              <View style={[styles.barFill, { width: `${val}%`, backgroundColor: color }]} />
            </View>
          </View>
        ))}
      </View>

      {/* Why Signal */}
      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>WHY {ai.signal}?</Text>
        {ai.reasons.map((r, i) => (
          <View key={i} style={styles.reasonRow}>
            <Text style={styles.reasonIcon}>{r.icon}</Text>
            <Text style={styles.reasonText}>{r.text}</Text>
          </View>
        ))}
      </View>

      {/* Technical Indicators */}
      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>TECHNICAL INDICATORS</Text>
        {[
          { ind: 'RSI (14)', val: '28.4', sig: 'OVERSOLD', color: COLORS.green },
          { ind: 'MA5 vs MA20', val: '121.2 / 118.9', sig: 'BULLISH X', color: COLORS.green },
          { ind: 'MACD', val: '+2.3', sig: 'BUY', color: COLORS.green },
          { ind: 'Volume Ratio', val: '2.3x avg', sig: 'HIGH', color: COLORS.warning },
          { ind: 'BB Width', val: '4.2%', sig: 'NORMAL', color: COLORS.warning },
        ].map(({ ind, val, sig, color }) => (
          <View key={ind} style={styles.indRow}>
            <Text style={styles.indLabel}>{ind}</Text>
            <Text style={styles.indVal}>{val}</Text>
            <Text style={[styles.indSig, { color }]}>{sig}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  blue: COLORS.blue,
  signalCard: {
    borderRadius: 12, borderWidth: 1, padding: 24,
    alignItems: 'center',
  },
  signalCardLabel: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 10, letterSpacing: 2, marginBottom: 8 },
  signalText: { fontFamily: 'monospace', fontSize: 40, fontWeight: '900', letterSpacing: 4 },
  confText: { fontFamily: 'monospace', fontSize: 14, fontWeight: '600', marginTop: 4 },
  panel: { backgroundColor: COLORS.panel, borderRadius: 8, borderWidth: 1, borderColor: COLORS.border, padding: 14 },
  sectionTitle: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 9, fontWeight: '600', letterSpacing: 2, marginBottom: 14 },
  modelRow: { marginBottom: 16 },
  modelHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
  modelLabel: { fontFamily: 'monospace', fontSize: 12, fontWeight: '600' },
  modelVal: { fontFamily: 'monospace', fontSize: 13, fontWeight: '800' },
  modelDesc: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 9, marginBottom: 6 },
  barBg: { height: 6, backgroundColor: COLORS.border, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3, opacity: 0.85 },
  reasonRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 8, gap: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border + '40' },
  reasonIcon: { fontSize: 18 },
  reasonText: { color: COLORS.textPrimary, fontFamily: 'monospace', fontSize: 12, flex: 1, lineHeight: 18 },
  indRow: { flexDirection: 'row', paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: COLORS.border + '40', alignItems: 'center' },
  indLabel: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 11, flex: 1 },
  indVal: { color: COLORS.textPrimary, fontFamily: 'monospace', fontSize: 11, flex: 1 },
  indSig: { fontFamily: 'monospace', fontSize: 11, fontWeight: '700', flex: 1, textAlign: 'right' },
});
