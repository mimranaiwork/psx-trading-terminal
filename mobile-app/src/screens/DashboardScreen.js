import React, { useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, FlatList, Dimensions
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { setSelectedSymbol, updatePrices } from '../store/store';
import { COLORS } from '../styles/theme';

const { width } = Dimensions.get('window');

function MiniSparkline({ changePct }) {
  const color = changePct >= 0 ? COLORS.green : COLORS.red;
  const points = Array.from({ length: 10 }, (_, i) =>
    20 + Math.sin(i * 0.8) * 8 + (changePct >= 0 ? i : -i) * 0.5
  );
  const maxP = Math.max(...points);
  const minP = Math.min(...points);
  const range = maxP - minP || 1;

  return (
    <View style={{ width: 50, height: 24 }}>
      {points.slice(1).map((p, i) => {
        const x1 = (i / (points.length - 1)) * 50;
        const x2 = ((i + 1) / (points.length - 1)) * 50;
        const y1 = ((maxP - points[i]) / range) * 24;
        const y2 = ((maxP - p) / range) * 24;
        return (
          <View key={i} style={{
            position: 'absolute',
            left: x1, top: Math.min(y1, y2),
            width: Math.max(x2 - x1, 1),
            height: Math.max(Math.abs(y2 - y1), 1),
            backgroundColor: color,
            opacity: 0.7,
          }} />
        );
      })}
    </View>
  );
}

function StockCard({ stock, selected, onPress }) {
  return (
    <TouchableOpacity onPress={onPress}
      style={[styles.stockCard, selected && { borderLeftColor: COLORS.green, borderLeftWidth: 2, backgroundColor: 'rgba(0,192,118,0.05)' }]}>
      <View style={styles.stockRow}>
        <View style={styles.stockLeft}>
          <Text style={styles.stockSymbol}>{stock.symbol}</Text>
          <Text style={styles.stockName}>{stock.name.substring(0, 14)}</Text>
        </View>
        <View style={styles.stockCenter}>
          <MiniSparkline changePct={stock.changePct} />
        </View>
        <View style={styles.stockRight}>
          <Text style={[styles.stockPrice, { color: stock.changePct >= 0 ? COLORS.green : COLORS.red }]}>
            {stock.price.toFixed(2)}
          </Text>
          <Text style={[styles.stockChange, { color: stock.changePct >= 0 ? COLORS.green : COLORS.red }]}>
            {stock.changePct >= 0 ? '+' : ''}{stock.changePct.toFixed(2)}%
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function DashboardScreen() {
  const stocks = useSelector(s => s.market.stocks);
  const selected = useSelector(s => s.market.selectedSymbol);
  const kse100 = useSelector(s => s.market.kse100);
  const ai = useSelector(s => s.ai);
  const dispatch = useDispatch();

  useEffect(() => {
    const interval = setInterval(() => dispatch(updatePrices()), 2000);
    return () => clearInterval(interval);
  }, [dispatch]);

  const selectedStock = stocks.find(s => s.symbol === selected);
  const signalColor = ai.signal === 'BUY' ? COLORS.green : ai.signal === 'SELL' ? COLORS.red : COLORS.warning;

  return (
    <View style={styles.container}>
      {/* KSE100 Bar */}
      <View style={styles.indexBar}>
        <Text style={styles.indexLabel}>KSE-100</Text>
        <Text style={styles.indexValue}>{kse100.value.toLocaleString()}</Text>
        <Text style={[styles.indexChange, { color: COLORS.green }]}>
          +{kse100.change.toFixed(2)} (+{kse100.changePct}%)
        </Text>
        <View style={[styles.liveIndicator, { backgroundColor: COLORS.green }]} />
        <Text style={[styles.liveText, { color: COLORS.green }]}>OPEN</Text>
      </View>

      {/* Selected stock info */}
      {selectedStock && (
        <View style={styles.selectedCard}>
          <View style={styles.selectedLeft}>
            <Text style={styles.selectedSymbol}>{selectedStock.symbol}</Text>
            <Text style={styles.selectedName}>{selectedStock.name}</Text>
          </View>
          <View style={styles.selectedRight}>
            <Text style={[styles.selectedPrice, { color: selectedStock.changePct >= 0 ? COLORS.green : COLORS.red }]}>
              ₨ {selectedStock.price.toFixed(2)}
            </Text>
            <Text style={[styles.selectedChange, { color: selectedStock.changePct >= 0 ? COLORS.green : COLORS.red }]}>
              {selectedStock.changePct >= 0 ? '+' : ''}{selectedStock.changePct.toFixed(2)}% Today
            </Text>
          </View>
          {/* AI Signal */}
          <View style={[styles.signalBadge, { backgroundColor: signalColor + '20', borderColor: signalColor + '50' }]}>
            <Text style={[styles.signalText, { color: signalColor }]}>{ai.signal}</Text>
            <Text style={[styles.signalConf, { color: signalColor }]}>{ai.confidence}%</Text>
          </View>
        </View>
      )}

      {/* Watchlist */}
      <Text style={styles.sectionHeader}>WATCHLIST</Text>
      <FlatList
        data={stocks}
        keyExtractor={item => item.symbol}
        renderItem={({ item }) => (
          <StockCard
            stock={item}
            selected={item.symbol === selected}
            onPress={() => dispatch(setSelectedSymbol(item.symbol))}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        style={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  indexBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    padding: 10, backgroundColor: COLORS.panel,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  indexLabel: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 10 },
  indexValue: { color: COLORS.textPrimary, fontFamily: 'monospace', fontSize: 13, fontWeight: '700' },
  indexChange: { fontFamily: 'monospace', fontSize: 11, fontWeight: '600', flex: 1 },
  liveIndicator: { width: 6, height: 6, borderRadius: 3 },
  liveText: { fontFamily: 'monospace', fontSize: 10, fontWeight: '700' },
  selectedCard: {
    flexDirection: 'row', alignItems: 'center',
    padding: 14, margin: 10, borderRadius: 8,
    backgroundColor: COLORS.panel, borderWidth: 1, borderColor: COLORS.border,
  },
  selectedLeft: { flex: 1 },
  selectedSymbol: { color: COLORS.textPrimary, fontFamily: 'monospace', fontSize: 16, fontWeight: '700' },
  selectedName: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 10, marginTop: 2 },
  selectedRight: { alignItems: 'flex-end', flex: 1 },
  selectedPrice: { fontFamily: 'monospace', fontSize: 18, fontWeight: '800' },
  selectedChange: { fontFamily: 'monospace', fontSize: 11, fontWeight: '600', marginTop: 2 },
  signalBadge: {
    marginLeft: 12, paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: 6, borderWidth: 1, alignItems: 'center',
  },
  signalText: { fontFamily: 'monospace', fontSize: 12, fontWeight: '800' },
  signalConf: { fontFamily: 'monospace', fontSize: 9, marginTop: 2 },
  sectionHeader: {
    color: COLORS.textSecondary, fontFamily: 'monospace',
    fontSize: 9, fontWeight: '600', letterSpacing: 2,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  list: { flex: 1 },
  stockCard: {
    paddingHorizontal: 12, paddingVertical: 10,
    backgroundColor: COLORS.panel,
  },
  stockRow: { flexDirection: 'row', alignItems: 'center' },
  stockLeft: { flex: 1 },
  stockSymbol: { color: COLORS.textPrimary, fontFamily: 'monospace', fontSize: 12, fontWeight: '700' },
  stockName: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 9, marginTop: 2 },
  stockCenter: { flex: 1, alignItems: 'center' },
  stockRight: { alignItems: 'flex-end' },
  stockPrice: { fontFamily: 'monospace', fontSize: 13, fontWeight: '700' },
  stockChange: { fontFamily: 'monospace', fontSize: 10, fontWeight: '600', marginTop: 2 },
  separator: { height: 1, backgroundColor: COLORS.border },
});
