import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, TextInput, StyleSheet,
  ScrollView, Modal, Alert
} from 'react-native';
import { useSelector } from 'react-redux';
import { COLORS } from '../styles/theme';

export default function TradeScreen() {
  const stocks = useSelector(s => s.market.stocks);
  const [symbol, setSymbol] = useState('OGDC');
  const [qty, setQty] = useState('1000');
  const [price, setPrice] = useState('120.50');
  const [orderType, setOrderType] = useState('LIMIT');
  const [slippage, setSlippage] = useState(0.5);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [confirmSide, setConfirmSide] = useState(null);

  const stock = stocks.find(s => s.symbol === symbol);
  const exposure = parseFloat(qty || 0) * parseFloat(price || 0);

  const handleOrder = (side) => {
    setConfirmSide(side);
    setConfirmVisible(true);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 12, gap: 12 }}>
      {/* Symbol Selector */}
      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>ORDER TICKET</Text>

        <Text style={styles.label}>SYMBOL</Text>
        <View style={styles.symbolRow}>
          {['OGDC', 'HBL', 'PPL', 'ENGRO', 'MCB'].map(sym => (
            <TouchableOpacity key={sym} onPress={() => {
              setSymbol(sym);
              const s = stocks.find(x => x.symbol === sym);
              if (s) setPrice(s.price.toFixed(2));
            }}
              style={[styles.chipBtn, symbol === sym && { backgroundColor: COLORS.green }]}>
              <Text style={[styles.chipText, symbol === sym && { color: COLORS.bg }]}>{sym}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Current Price */}
        {stock && (
          <View style={styles.livePriceRow}>
            <Text style={styles.label}>MARKET PRICE</Text>
            <Text style={[styles.livePrice, { color: stock.changePct >= 0 ? COLORS.green : COLORS.red }]}>
              ₨ {stock.price.toFixed(2)}
            </Text>
          </View>
        )}

        {/* Order Type */}
        <Text style={styles.label}>ORDER TYPE</Text>
        <View style={styles.orderTypeRow}>
          {['MARKET', 'LIMIT', 'STOP'].map(t => (
            <TouchableOpacity key={t} onPress={() => setOrderType(t)}
              style={[styles.typeBtn, orderType === t && { backgroundColor: COLORS.green }]}>
              <Text style={[styles.typeBtnText, orderType === t && { color: COLORS.bg }]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Qty */}
        <Text style={styles.label}>QUANTITY</Text>
        <TextInput
          style={styles.input}
          value={qty}
          onChangeText={setQty}
          keyboardType="numeric"
          placeholderTextColor={COLORS.textSecondary}
        />

        {/* Price */}
        {orderType !== 'MARKET' && (
          <>
            <Text style={styles.label}>PRICE (PKR)</Text>
            <TextInput
              style={styles.input}
              value={price}
              onChangeText={setPrice}
              keyboardType="decimal-pad"
              placeholderTextColor={COLORS.textSecondary}
            />
          </>
        )}
      </View>

      {/* Risk Preview */}
      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>RISK PREVIEW</Text>
        {[
          { label: 'Exposure', val: `₨ ${(exposure / 1000).toFixed(1)}K` },
          { label: 'Margin Req (20%)', val: `₨ ${(exposure * 0.2 / 1000).toFixed(1)}K` },
          { label: 'Max Slippage', val: `₨ ${(exposure * slippage / 100 / 1000).toFixed(1)}K` },
        ].map(({ label, val }) => (
          <View key={label} style={styles.riskRow}>
            <Text style={styles.riskLabel}>{label}</Text>
            <Text style={styles.riskVal}>{val}</Text>
          </View>
        ))}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionRow}>
        <TouchableOpacity onPress={() => handleOrder('BUY')}
          style={[styles.actionBtn, { backgroundColor: COLORS.green }]}>
          <Text style={styles.actionBtnText}>BUY</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleOrder('SELL')}
          style={[styles.actionBtn, { backgroundColor: COLORS.red }]}>
          <Text style={styles.actionBtnText}>SELL</Text>
        </TouchableOpacity>
      </View>

      {/* Confirm Modal */}
      <Modal visible={confirmVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { borderColor: confirmSide === 'BUY' ? COLORS.green : COLORS.red }]}>
            <Text style={[styles.modalTitle, { color: confirmSide === 'BUY' ? COLORS.green : COLORS.red }]}>
              CONFIRM {confirmSide}
            </Text>
            <Text style={styles.modalDetail}>{qty} × {symbol} @ {price}</Text>
            <Text style={styles.modalTotal}>Total: ₨ {(parseFloat(qty || 0) * parseFloat(price || 0)).toLocaleString()}</Text>
            <View style={styles.modalBtnRow}>
              <TouchableOpacity onPress={() => setConfirmVisible(false)} style={styles.cancelBtn}>
                <Text style={styles.cancelBtnText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => { setConfirmVisible(false); Alert.alert('Order Placed', `${confirmSide} order for ${symbol} submitted!`); }}
                style={[styles.confirmBtn, { backgroundColor: confirmSide === 'BUY' ? COLORS.green : COLORS.red }]}>
                <Text style={styles.confirmBtnText}>CONFIRM</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  panel: {
    backgroundColor: COLORS.panel, borderRadius: 8,
    borderWidth: 1, borderColor: COLORS.border, padding: 14,
  },
  sectionTitle: {
    color: COLORS.textSecondary, fontFamily: 'monospace',
    fontSize: 9, fontWeight: '600', letterSpacing: 2, marginBottom: 14,
  },
  label: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 10, marginBottom: 6, marginTop: 10 },
  symbolRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chipBtn: {
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 4, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.bg,
  },
  chipText: { color: COLORS.textPrimary, fontFamily: 'monospace', fontSize: 11, fontWeight: '600' },
  livePriceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  livePrice: { fontFamily: 'monospace', fontSize: 20, fontWeight: '800' },
  orderTypeRow: { flexDirection: 'row', gap: 8 },
  typeBtn: {
    flex: 1, paddingVertical: 8, borderRadius: 4,
    alignItems: 'center', backgroundColor: COLORS.border,
  },
  typeBtnText: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 11, fontWeight: '600' },
  input: {
    backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: 6, padding: 10, color: COLORS.textPrimary,
    fontFamily: 'monospace', fontSize: 14,
  },
  riskRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border + '60' },
  riskLabel: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 11 },
  riskVal: { color: COLORS.textPrimary, fontFamily: 'monospace', fontSize: 12, fontWeight: '600' },
  actionRow: { flexDirection: 'row', gap: 12 },
  actionBtn: { flex: 1, paddingVertical: 16, borderRadius: 8, alignItems: 'center' },
  actionBtnText: { color: COLORS.bg, fontFamily: 'monospace', fontSize: 16, fontWeight: '800', letterSpacing: 2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 20 },
  modalCard: {
    backgroundColor: COLORS.panel, borderRadius: 12,
    borderWidth: 1, padding: 24,
  },
  modalTitle: { fontFamily: 'monospace', fontSize: 20, fontWeight: '800', textAlign: 'center', marginBottom: 8 },
  modalDetail: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 12, textAlign: 'center', marginBottom: 4 },
  modalTotal: { color: COLORS.textPrimary, fontFamily: 'monospace', fontSize: 15, fontWeight: '700', textAlign: 'center', marginBottom: 20 },
  modalBtnRow: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, paddingVertical: 12, borderRadius: 6, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  cancelBtnText: { color: COLORS.textSecondary, fontFamily: 'monospace', fontSize: 13, fontWeight: '600' },
  confirmBtn: { flex: 1, paddingVertical: 12, borderRadius: 6, alignItems: 'center' },
  confirmBtnText: { color: COLORS.bg, fontFamily: 'monospace', fontSize: 13, fontWeight: '800' },
});
