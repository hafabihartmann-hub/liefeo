import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCart, useAuth } from '../context/AppContext';
import { orderApi, loyaltyApi } from '../services/api';
import { Button, Card, EmptyState } from '../components/UI';
import { COLORS, SPACING, RADIUS, FONTS, SHADOW } from '../utils/theme';

const ORDER_TYPES = [
  { key: 'delivery', label: 'Lieferung', icon: 'bicycle-outline' },
  { key: 'pickup', label: 'Abholung', icon: 'bag-outline' },
];

export default function CartScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { cart, addItem, removeItem, clearCart, subtotal } = useCart();
  const [orderType, setOrderType] = useState('delivery');
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(null);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [couponLoading, setCouponLoading] = useState(false);

  const deliveryFee = orderType === 'delivery' ? (cart.restaurant?.delivery_fee || 0) : 0;
  const discount = couponDiscount?.discount || 0;
  const total = Math.max(0, subtotal + deliveryFee - discount);
  const loyaltyEarned = Math.floor(total);

  const validateCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    try {
      const res = await loyaltyApi.validateCoupon(couponCode.trim(), cart.restaurant?.id, subtotal);
      setCouponDiscount(res.data);
      Alert.alert('✅ Gutschein aktiviert!', `Du sparst ${res.data.discount.toFixed(2)} €`);
    } catch (e) {
      setCouponDiscount(null);
      Alert.alert('Ungültiger Gutschein', e.message);
    } finally {
      setCouponLoading(false);
    }
  };

  const placeOrder = async () => {
    if (!user) { router.push('/auth/login'); return; }
    if (subtotal < (cart.restaurant?.min_order || 0)) {
      Alert.alert('Mindestbestellwert', `Bitte bestelle für mindestens ${cart.restaurant?.min_order?.toFixed(2)} €`);
      return;
    }

    const defaultAddress = user.addresses?.find(a => a.is_default) || user.addresses?.[0];
    if (orderType === 'delivery' && !defaultAddress) {
      Alert.alert('Adresse fehlt', 'Bitte füge zuerst eine Lieferadresse hinzu.', [
        { text: 'Adresse hinzufügen', onPress: () => router.push('/address') }
      ]);
      return;
    }

    setLoading(true);
    try {
      const res = await orderApi.create({
        restaurant_id: cart.restaurant.id,
        items: cart.items.map(i => ({ id: i.id, quantity: i.quantity })),
        order_type: orderType,
        delivery_address: orderType === 'delivery' ? defaultAddress : null,
        scheduled_at: scheduledTime || null,
        special_instructions: specialInstructions || null,
        coupon_code: couponCode || null,
      });
      clearCart();
      router.replace(`/order-tracking/${res.data.id}`);
    } catch (e) {
      Alert.alert('Bestellung fehlgeschlagen', e.message);
    } finally {
      setLoading(false);
    }
  };

  if (!cart.items.length) {
    return (
      <EmptyState
        icon="cart-outline"
        title="Dein Warenkorb ist leer"
        subtitle="Entdecke Restaurants in deiner Nähe und bestelle dein Lieblingsessen."
        action={{ title: 'Restaurants entdecken', onPress: () => router.push('/') }}
      />
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle]}>Warenkorb</Text>
        <TouchableOpacity onPress={() => { Alert.alert('Warenkorb leeren?', '', [{ text: 'Abbrechen' }, { text: 'Leeren', style: 'destructive', onPress: clearCart }]) }}>
          <Text style={{ fontSize: 14, color: COLORS.error }}>Leeren</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 160, padding: SPACING.lg }}>

        {/* Restaurant name */}
        <View style={styles.restBadge}>
          <Ionicons name="restaurant-outline" size={16} color={COLORS.primary} />
          <Text style={[{ fontSize: 14, color: COLORS.text }, FONTS.semibold]}>{cart.restaurant?.name}</Text>
        </View>

        {/* Order type toggle */}
        <Card style={{ marginBottom: 14 }}>
          <Text style={styles.sectionTitle}>Bestellart</Text>
          <View style={styles.toggleRow}>
            {ORDER_TYPES.map(type => {
              const available = type.key === 'delivery' ? cart.restaurant?.has_delivery : cart.restaurant?.has_pickup;
              return (
                <TouchableOpacity key={type.key} onPress={() => available && setOrderType(type.key)} disabled={!available}
                  style={[styles.toggleBtn, orderType === type.key && styles.toggleBtnActive, !available && { opacity: 0.4 }]}>
                  <Ionicons name={type.icon} size={18} color={orderType === type.key ? '#fff' : COLORS.textSecondary} />
                  <Text style={[{ fontSize: 14 }, FONTS.medium, orderType === type.key ? { color: '#fff' } : { color: COLORS.textSecondary }]}>{type.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>

        {/* Items */}
        <Card style={{ marginBottom: 14 }}>
          <Text style={styles.sectionTitle}>Deine Artikel</Text>
          {cart.items.map(item => (
            <View key={item.id} style={styles.cartItem}>
              <Text style={[{ fontSize: 13, color: COLORS.text, flex: 1 }, FONTS.medium]}>{item.name}</Text>
              <View style={styles.qtyRow}>
                <TouchableOpacity onPress={() => removeItem(item.id)} style={styles.qtyBtn}>
                  <Ionicons name="remove" size={14} color={COLORS.primary} />
                </TouchableOpacity>
                <Text style={[{ fontSize: 14, minWidth: 20, textAlign: 'center' }, FONTS.bold]}>{item.quantity}</Text>
                <TouchableOpacity onPress={() => addItem(cart.restaurant, item)} style={styles.qtyBtn}>
                  <Ionicons name="add" size={14} color={COLORS.primary} />
                </TouchableOpacity>
              </View>
              <Text style={[{ fontSize: 14, color: COLORS.text, minWidth: 60, textAlign: 'right' }, FONTS.semibold]}>
                {(item.price * item.quantity).toFixed(2)} €
              </Text>
            </View>
          ))}
        </Card>

        {/* Special instructions */}
        <Card style={{ marginBottom: 14 }}>
          <Text style={styles.sectionTitle}>Anmerkungen</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Keine Zwiebeln, bitte klingeln... (optional)"
            placeholderTextColor={COLORS.textMuted}
            value={specialInstructions}
            onChangeText={setSpecialInstructions}
            multiline numberOfLines={3}
          />
        </Card>

        {/* Scheduled delivery */}
        <Card style={{ marginBottom: 14 }}>
          <Text style={styles.sectionTitle}>Geplante Lieferung</Text>
          <TextInput
            style={styles.input}
            placeholder="z.B. 18:30 (leer = sofort)"
            placeholderTextColor={COLORS.textMuted}
            value={scheduledTime}
            onChangeText={setScheduledTime}
          />
        </Card>

        {/* Coupon */}
        <Card style={{ marginBottom: 14 }}>
          <Text style={styles.sectionTitle}>Gutscheincode</Text>
          <View style={styles.couponRow}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Code eingeben (z.B. WILLKOMMEN10)"
              placeholderTextColor={COLORS.textMuted}
              value={couponCode}
              onChangeText={(v) => { setCouponCode(v.toUpperCase()); setCouponDiscount(null); }}
              autoCapitalize="characters"
            />
            <Button title="Einlösen" onPress={validateCoupon} loading={couponLoading} size="sm" variant={couponDiscount ? 'secondary' : 'primary'} style={{ minWidth: 90 }} />
          </View>
          {couponDiscount && (
            <Text style={{ fontSize: 13, color: COLORS.success, marginTop: 6 }}>
              ✅ -{couponDiscount.discount.toFixed(2)} € Rabatt
            </Text>
          )}
        </Card>

        {/* Summary */}
        <Card style={{ marginBottom: 14 }}>
          <Text style={styles.sectionTitle}>Zusammenfassung</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Zwischensumme</Text>
            <Text style={styles.summaryValue}>{subtotal.toFixed(2)} €</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Liefergebühr</Text>
            <Text style={[styles.summaryValue, deliveryFee === 0 && { color: COLORS.success }]}>
              {deliveryFee === 0 ? 'Gratis' : `${deliveryFee.toFixed(2)} €`}
            </Text>
          </View>
          <View style={[styles.summaryRow, { backgroundColor: '#FFF8E1', borderRadius: RADIUS.sm, padding: 8, marginVertical: 4 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="shield-checkmark" size={14} color={COLORS.success} />
              <Text style={[{ fontSize: 13, color: COLORS.success }, FONTS.semibold]}>Servicegebühr</Text>
            </View>
            <Text style={[{ fontSize: 13, color: COLORS.success }, FONTS.bold]}>0,00 € ✓</Text>
          </View>
          {discount > 0 && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: COLORS.success }]}>Gutschein</Text>
              <Text style={[styles.summaryValue, { color: COLORS.success }]}>-{discount.toFixed(2)} €</Text>
            </View>
          )}
          <View style={[styles.summaryRow, { borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 10, marginTop: 4 }]}>
            <Text style={[{ fontSize: 17, color: COLORS.text }, FONTS.bold]}>Gesamt</Text>
            <Text style={[{ fontSize: 17, color: COLORS.primary }, FONTS.bold]}>{total.toFixed(2)} €</Text>
          </View>
          <View style={[styles.summaryRow, { marginTop: 4 }]}>
            <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>Du sammelst</Text>
            <Text style={{ fontSize: 12, color: COLORS.warning }}>⭐ +{loyaltyEarned} Punkte</Text>
          </View>
        </Card>

      </ScrollView>

      {/* Place order button */}
      <View style={[styles.footer, SHADOW.lg]}>
        <Button
          title={`Jetzt bestellen · ${total.toFixed(2)} €`}
          onPress={placeOrder}
          loading={loading}
          size="lg"
          icon="checkmark-circle-outline"
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.lg, paddingTop: 52, backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  headerTitle: { fontSize: 18, color: COLORS.text, ...FONTS.bold },
  restBadge: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.surface, borderRadius: RADIUS.full, paddingHorizontal: 14, paddingVertical: 8, alignSelf: 'flex-start', marginBottom: 14, ...SHADOW.sm },
  sectionTitle: { fontSize: 15, color: COLORS.text, marginBottom: 10, ...FONTS.semibold },
  toggleRow: { flexDirection: 'row', gap: 8 },
  toggleBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.md, padding: 12 },
  toggleBtnActive: { backgroundColor: COLORS.primary },
  cartItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  qtyBtn: { width: 26, height: 26, borderRadius: 13, backgroundColor: COLORS.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  input: { backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.md, padding: SPACING.md, fontSize: 14, color: COLORS.text },
  textArea: { backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.md, padding: SPACING.md, fontSize: 14, color: COLORS.text, textAlignVertical: 'top', minHeight: 72 },
  couponRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  summaryLabel: { fontSize: 14, color: COLORS.textSecondary },
  summaryValue: { fontSize: 14, color: COLORS.text, ...FONTS.medium },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: SPACING.lg, paddingBottom: 34, backgroundColor: COLORS.surface, borderTopWidth: 1, borderTopColor: COLORS.border },
});
