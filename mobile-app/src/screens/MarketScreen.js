import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import { COLORS } from '../styles/theme';

export default function MarketScreen() {
  const stocks = useSelector(s => s.market.stocks);
  const kse100 = useSelector(s => s.market.kse100);

  const sorted = [...stocks].sort((a, b) => b.changePct - a.changePct);
  const gainers = sorted.slice(0, 4);
  const losers = sorted.slice(-4).reverse();

  const indices = [
    { name: 'KSE-100', val: kse100.value.toLocaleString(), pct: kse100.changePct },
    { name: 'KSE-30', val: '23,842', pct: 0.48 },
    { name: 'KMI-30', val: '71,234', pct: -0.21 },
    { name: 'USD/PKR', val: '278.40', pct: 0.12 },
  ];

  const sectors = [
    { name: 'Banks', change: 1.8 },
    { name: 'Oil & Gas', change: 0.9 },
    { name: 'Cement', change: -1.2 },
    { name: 'FMCG', change: 2.1 },
    { name: 'Fertilizer', change: 2.2 },
    { name: 'Power', change: -2.3 },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 12, gap: 12 }}>
      {/* Indices */}
      <View style={styles.grid2}>
        {indices.map(idx => (
          <View key={idx.name} style={styles.idxCard}>
            <Text style={styles.idxName}>{idx.name}</Text>
            <Text style={styles.idxVal}>{idx.val}</Text>
            <Text style={[styles.idxPct, { color: idx.pct >= 0 ? COLORS.green : COLORS.red }]}>
              {idx.pct >= 0 ? '+' : ''}{idx.pct}%
            </Text>
          </View>
        ))}
      </View>

      {/* Sector Heatmap */}
      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>SECTOR HEATMAP</Text>
        <View style={styles.heatGrid}>
          {sectors.map(sector => {
            const intensity = Math.min(Math.abs(sector.change) / 3, 1);
            const isPos = sector.change >= 0;
            const bg = isPos ? `rgba(0,192,118,${intensity * 0.35})` : `rgba(255,77,79,${intensity * 0.35})`;
            const border = isPos ? `rgba(0,192,118,0.4)` : `rgba(255,77,79,0.4)`;
            return (
              <View key={sector.name} style={[styles.heatCell, { backgroundColor: bg, borderColor: border }]}>
                <Text style={styles.heatName}>{sector.name}</Text>
                <Text style={[styles.heatPct, { color: isPos ? COLORS.green : COLORS.red }]}>
                  {isPos ? '+' : ''}{sector.change}%
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Gainers */}
      <View style={styles.panel}>
        <Text style={[styles.sectionTitle, { color: COLORS.green }]}>TOP GAINERS</Text>
        {gainers.map(s => (
          <View key={s.symbol} style={styles.stockRow}>
            <View style={styles.stockLeft}>
              <Text style={styles.stockSym}>{s.symbol}</Text>
              <Text style={styles.stockVol}>{(s.volume / 1000000).toFixed(2)}M vol</Text>
            </View>
            <View style={styles.stockRight}>
              <Text style={styles.stockPrice}>{s.price.toFixed(2)}</Text>
              <Text style={[styles.stockPct, { color: COLORS.green }]}>+{s.changePct.toFixed(2)}%</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Losers */}
      <View style={styles.panel}>
        <Text style={[styles.sectionTitle, { color: COLORS.red }]}>TOP LOSERS</Text>
        {losers.map(s => (
          <View key={s.symbol} style={styles.stockRow}>
            <View style={styles.stockLeft}>
              <Text style={styles.stockSym}>{s.symbol}</Text>
              <Text style={styles.stockVol}>{(s.volume / 1000000).toFixed(2)}M vol</Text>
            </View>
            <View style={styles.stockRight}>
              <Text style={styles.stockPrice}>{s.price.toFixed(2)}</Text>
              <Text style={[styles.stockPct, { color: COLORS.red }]}>{s.changePct.toFixed(2)}%</Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  idxCard: {
    flex: 1, minWidth: '45%', backgroundColor: COLORS.panel,
    borderRadius: 8, borderWidth: 1, borderColor: COLORS.border, padding: 12,
  },
  idxName: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 9, letterSpacing: 1, marginBottom: 4 },
  idxVal: { color: COLORS.textPrimary, fontFamily: 'monospace', fontSize: 15, fontWeight: '800' },
  idxPct: { fontFamily: 'monospace', fontSize: 12, fontWeight: '700', marginTop: 2 },
  panel: { backgroundColor: COLORS.panel, borderRadius: 8, borderWidth: 1, borderColor: COLORS.border, padding: 14 },
  sectionTitle: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 9, fontWeight: '600', letterSpacing: 2, marginBottom: 12 },
  heatGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  heatCell: { minWidth: '30%', flex: 1, borderRadius: 6, borderWidth: 1, padding: 10, alignItems: 'center' },
  heatName: { color: COLORS.textPrimary, fontFamily: 'monospace', fontSize: 11, fontWeight: '600' },
  heatPct: { fontFamily: 'monospace', fontSize: 13, fontWeight: '800', marginTop: 4 },
  stockRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border + '40' },
  stockLeft: {},
  stockSym: { color: COLORS.textPrimary, fontFamily: 'monospace', fontSize: 13, fontWeight: '700' },
  stockVol: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 9, marginTop: 2 },
  stockRight: { alignItems: 'flex-end' },
  stockPrice: { color: COLORS.textPrimary, fontFamily: 'monospace', fontSize: 13, fontWeight: '600' },
  stockPct: { fontFamily: 'monospace', fontSize: 12, fontWeight: '700', marginTop: 2 },
});
