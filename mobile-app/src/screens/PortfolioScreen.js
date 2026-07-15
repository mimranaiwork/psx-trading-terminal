import React from 'react';
import { View, Text, ScrollView, StyleSheet, FlatList } from 'react-native';
import { useSelector } from 'react-redux';
import { COLORS } from '../styles/theme';

export default function PortfolioScreen() {
  const portfolio = useSelector(s => s.portfolio);
  const stocks = useSelector(s => s.market.stocks);

  const positions = portfolio.positions.map(p => {
    const live = stocks.find(s => s.symbol === p.symbol);
    const currentPrice = live ? live.price : p.currentPrice;
    const pnl = (currentPrice - p.avgPrice) * p.qty;
    const pnlPct = ((currentPrice - p.avgPrice) / p.avgPrice) * 100;
    return { ...p, currentPrice, pnl, pnlPct };
  });

  const metrics = [
    { label: 'EQUITY', val: `₨${(portfolio.equity / 1000000).toFixed(2)}M`, color: COLORS.textPrimary },
    { label: 'DAILY P&L', val: `+₨${(portfolio.dailyPnL / 1000).toFixed(1)}K`, color: COLORS.green },
    { label: 'UNREALIZED', val: `+₨${(portfolio.unrealizedPnL / 1000).toFixed(1)}K`, color: COLORS.green },
    { label: 'EXPOSURE', val: `${portfolio.exposure}%`, color: COLORS.warning },
  ];

  const riskMetrics = [
    { label: 'Sharpe Ratio', val: portfolio.sharpeRatio.toFixed(2), color: COLORS.green },
    { label: 'Max Drawdown', val: `${portfolio.maxDrawdown}%`, color: COLORS.red },
    { label: 'Exposure', val: `${portfolio.exposure}%`, color: COLORS.warning },
  ];

  const statusColor = { FILLED: COLORS.green, PENDING: COLORS.warning, PARTIAL: COLORS.warning, REJECTED: COLORS.red };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 12, gap: 12 }}>
      {/* Summary Cards */}
      <View style={styles.grid2}>
        {metrics.map(({ label, val, color }) => (
          <View key={label} style={styles.metricCard}>
            <Text style={styles.metricLabel}>{label}</Text>
            <Text style={[styles.metricVal, { color }]}>{val}</Text>
          </View>
        ))}
      </View>

      {/* Positions */}
      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>OPEN POSITIONS</Text>
        {positions.map(pos => (
          <View key={pos.symbol} style={styles.positionRow}>
            <View style={styles.posLeft}>
              <Text style={styles.posSymbol}>{pos.symbol}</Text>
              <Text style={styles.posQty}>{pos.qty.toLocaleString()} shares</Text>
            </View>
            <View style={styles.posCenter}>
              <Text style={styles.posAvg}>Avg: {pos.avgPrice.toFixed(2)}</Text>
              <Text style={styles.posCurrent}>Now: {pos.currentPrice.toFixed(2)}</Text>
            </View>
            <View style={styles.posRight}>
              <Text style={[styles.posPnl, { color: pos.pnl >= 0 ? COLORS.green : COLORS.red }]}>
                {pos.pnl >= 0 ? '+' : ''}₨{(pos.pnl / 1000).toFixed(1)}K
              </Text>
              <Text style={[styles.posPct, { color: pos.pnl >= 0 ? COLORS.green : COLORS.red }]}>
                {pos.pnlPct >= 0 ? '+' : ''}{pos.pnlPct.toFixed(2)}%
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* Risk Metrics */}
      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>RISK METRICS</Text>
        {riskMetrics.map(({ label, val, color }) => (
          <View key={label} style={styles.riskRow}>
            <Text style={styles.riskLabel}>{label}</Text>
            <Text style={[styles.riskVal, { color }]}>{val}</Text>
          </View>
        ))}
      </View>

      {/* Sector Exposure */}
      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>SECTOR EXPOSURE</Text>
        {[
          { name: 'Banks', pct: 35, color: '#4DA6FF' },
          { name: 'Oil & Gas', pct: 30, color: COLORS.warning },
          { name: 'Cement', pct: 15, color: '#9B59B6' },
          { name: 'FMCG', pct: 12, color: COLORS.green },
          { name: 'Power', pct: 8, color: COLORS.red },
        ].map(({ name, pct, color }) => (
          <View key={name} style={{ marginBottom: 10 }}>
            <View style={styles.sectorHeader}>
              <Text style={[styles.sectorName, { color }]}>{name}</Text>
              <Text style={styles.sectorPct}>{pct}%</Text>
            </View>
            <View style={styles.barBg}>
              <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
            </View>
          </View>
        ))}
      </View>

      {/* Orders */}
      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>RECENT ORDERS</Text>
        {portfolio.orders.map(order => (
          <View key={order.id} style={styles.orderRow}>
            <View style={styles.orderLeft}>
              <Text style={styles.orderSymbol}>{order.symbol}</Text>
              <Text style={styles.orderId}>{order.id}</Text>
            </View>
            <View style={styles.orderMid}>
              <Text style={[styles.orderType, { color: order.type === 'BUY' ? COLORS.green : COLORS.red }]}>
                {order.type}
              </Text>
              <Text style={styles.orderQty}>{order.qty.toLocaleString()}</Text>
            </View>
            <View style={styles.orderRight}>
              <Text style={[styles.orderStatus, { color: statusColor[order.status] }]}>{order.status}</Text>
              <Text style={styles.orderTime}>{order.time}</Text>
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
  metricCard: {
    flex: 1, minWidth: '45%', backgroundColor: COLORS.panel,
    borderRadius: 8, borderWidth: 1, borderColor: COLORS.border, padding: 12,
  },
  metricLabel: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 9, fontWeight: '600', letterSpacing: 1, marginBottom: 6 },
  metricVal: { fontFamily: 'monospace', fontSize: 18, fontWeight: '800' },
  panel: { backgroundColor: COLORS.panel, borderRadius: 8, borderWidth: 1, borderColor: COLORS.border, padding: 14 },
  sectionTitle: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 9, fontWeight: '600', letterSpacing: 2, marginBottom: 12 },
  positionRow: { flexDirection: 'row', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border + '50', alignItems: 'center' },
  posLeft: { flex: 1 },
  posSymbol: { color: COLORS.textPrimary, fontFamily: 'monospace', fontSize: 13, fontWeight: '700' },
  posQty: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 9, marginTop: 2 },
  posCenter: { flex: 1 },
  posAvg: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 10 },
  posCurrent: { color: COLORS.textPrimary, fontFamily: 'monospace', fontSize: 10 },
  posRight: { alignItems: 'flex-end' },
  posPnl: { fontFamily: 'monospace', fontSize: 13, fontWeight: '700' },
  posPct: { fontFamily: 'monospace', fontSize: 10, marginTop: 2 },
  riskRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border + '40' },
  riskLabel: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 11 },
  riskVal: { fontFamily: 'monospace', fontSize: 13, fontWeight: '700' },
  sectorHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  sectorName: { fontFamily: 'monospace', fontSize: 11, fontWeight: '600' },
  sectorPct: { color: COLORS.textPrimary, fontFamily: 'monospace', fontSize: 11 },
  barBg: { height: 6, backgroundColor: COLORS.border, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3, opacity: 0.8 },
  orderRow: { flexDirection: 'row', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border + '50', alignItems: 'center' },
  orderLeft: { flex: 1 },
  orderSymbol: { color: COLORS.textPrimary, fontFamily: 'monospace', fontSize: 13, fontWeight: '700' },
  orderId: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 9, marginTop: 2 },
  orderMid: { flex: 1 },
  orderType: { fontFamily: 'monospace', fontSize: 12, fontWeight: '700' },
  orderQty: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 10, marginTop: 2 },
  orderRight: { alignItems: 'flex-end' },
  orderStatus: { fontFamily: 'monospace', fontSize: 11, fontWeight: '700' },
  orderTime: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 9, marginTop: 2 },
});
