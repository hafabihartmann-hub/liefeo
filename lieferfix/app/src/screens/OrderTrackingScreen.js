import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Animated, Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { orderApi } from '../services/api';
import { LoadingSpinner, Button, OrderStatusBadge } from '../components/UI';
import { COLORS, SPACING, RADIUS, FONTS, SHADOW } from '../utils/theme';

const STATUS_STEPS = [
  { key: 'confirmed',  label: 'Bestätigt',       icon: 'checkmark-circle', desc: 'Deine Bestellung wurde angenommen' },
  { key: 'preparing',  label: 'Zubereitung',      icon: 'restaurant',       desc: 'Das Restaurant bereitet dein Essen zu' },
  { key: 'ready',      label: 'Fertig',           icon: 'bag-check',        desc: 'Dein Essen ist bereit zur Abholung' },
  { key: 'on_the_way', label: 'Unterwegs',        icon: 'bicycle',          desc: 'Dein Fahrer ist auf dem Weg zu dir' },
  { key: 'delivered',  label: 'Geliefert',        icon: 'home',             desc: 'Guten Appetit!' },
];

export default function OrderTrackingScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pollRef = useRef(null);

  useEffect(() => {
    loadOrder();
    startPolling();
    startPulse();
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, []);

  const startPolling = () => {
    pollRef.current = setInterval(() => {
      loadOrder(false);
    }, 15000); // poll every 15s
  };

  const startPulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  };

  const loadOrder = async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      const res = await orderApi.get(id);
      setOrder(res.data);
      if (res.data.status === 'delivered' || res.data.status === 'cancelled') {
        if (pollRef.current) clearInterval(pollRef.current);
      }
    } catch (e) {
      if (showLoader) Alert.alert('Fehler', e.message);
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  const handleCancel = () => {
    Alert.alert('Bestellung stornieren?', 'Dies kann nicht rückgängig gemacht werden.', [
      { text: 'Abbrechen' },
      { text: 'Stornieren', style: 'destructive', onPress: async () => {
        try {
          await orderApi.cancel(id);
          loadOrder();
        } catch (e) { Alert.alert('Fehler', e.message); }
      }}
    ]);
  };

  if (loading) return <LoadingSpinner text="Bestellung wird geladen..." />;
  if (!order) return null;

  const currentStepIndex = STATUS_STEPS.findIndex(s => s.key === order.status);
  const isActive = !['delivered', 'cancelled'].includes(order.status);
  const estimatedTime = order.estimated_delivery ? new Date(order.estimated_delivery) : null;
  const minutesLeft = estimatedTime ? Math.max(0, Math.round((estimatedTime - Date.now()) / 60000)) : null;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace('/')} style={styles.homeBtn}>
          <Ionicons name="home-outline" size={22} color={COLORS.text} />
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={[styles.headerTitle]}>Bestellung verfolgen</Text>
          <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>#{id.slice(0, 8).toUpperCase()}</Text>
        </View>
        <TouchableOpacity onPress={() => loadOrder(false)} style={styles.homeBtn}>
          <Ionicons name="refresh-outline" size={22} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: SPACING.lg, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>

        {/* ETA Card */}
        {isActive && (
          <View style={[styles.etaCard, SHADOW.md]}>
            <Animated.View style={[styles.etaPulse, { transform: [{ scale: pulseAnim }] }]}>
              <Ionicons name="bicycle" size={28} color="#fff" />
            </Animated.View>
            <View style={{ flex: 1 }}>
              {minutesLeft !== null && minutesLeft > 0 ? (
                <>
                  <Text style={styles.etaTime}>~{minutesLeft} Min</Text>
                  <Text style={styles.etaLabel}>Geschätzte Lieferzeit</Text>
                </>
              ) : order.status === 'delivered' ? (
                <>
                  <Text style={styles.etaTime}>Geliefert! 🎉</Text>
                  <Text style={styles.etaLabel}>Guten Appetit!</Text>
                </>
              ) : (
                <>
                  <Text style={styles.etaTime}>In Bearbeitung</Text>
                  <Text style={styles.etaLabel}>Deine Bestellung wird vorbereitet</Text>
                </>
              )}
            </View>
            <OrderStatusBadge status={order.status} />
          </View>
        )}

        {order.status === 'cancelled' && (
          <View style={[styles.cancelCard, SHADOW.sm]}>
            <Ionicons name="close-circle" size={32} color={COLORS.error} />
            <View>
              <Text style={[{ fontSize: 17, color: COLORS.error }, FONTS.bold]}>Storniert</Text>
              <Text style={{ fontSize: 13, color: COLORS.textSecondary }}>Deine Bestellung wurde storniert</Text>
            </View>
          </View>
        )}

        {order.status === 'delivered' && (
          <View style={[styles.deliveredCard, SHADOW.sm]}>
            <Text style={{ fontSize: 40 }}>🎉</Text>
            <View>
              <Text style={[{ fontSize: 17, color: COLORS.success }, FONTS.bold]}>Geliefert!</Text>
              <Text style={{ fontSize: 13, color: COLORS.textSecondary }}>+{order.loyalty_points_earned} Punkte erhalten</Text>
            </View>
          </View>
        )}

        {/* Status Timeline */}
        <View style={[styles.timelineCard, SHADOW.sm]}>
          <Text style={styles.sectionTitle}>Bestellstatus</Text>
          {STATUS_STEPS.map((step, idx) => {
            const isCompleted = idx < currentStepIndex;
            const isCurrent = idx === currentStepIndex && isActive;
            const isPending = idx > currentStepIndex;

            return (
              <View key={step.key} style={styles.timelineStep}>
                {/* Line */}
                {idx < STATUS_STEPS.length - 1 && (
                  <View style={[styles.timelineLine, (isCompleted || isCurrent) && { backgroundColor: COLORS.primary }]} />
                )}
                {/* Icon */}
                <Animated.View style={[
                  styles.stepIcon,
                  isCompleted && { backgroundColor: COLORS.success, borderColor: COLORS.success },
                  isCurrent && { backgroundColor: COLORS.primary, borderColor: COLORS.primary, transform: [{ scale: pulseAnim }] },
                  isPending && { backgroundColor: COLORS.surface, borderColor: COLORS.border },
                ]}>
                  <Ionicons
                    name={isCompleted ? 'checkmark' : `${step.icon}-outline`}
                    size={14}
                    color={isCompleted || isCurrent ? '#fff' : COLORS.textMuted}
                  />
                </Animated.View>
                {/* Text */}
                <View style={styles.stepContent}>
                  <Text style={[styles.stepLabel, (isCompleted || isCurrent) && { color: COLORS.text }]}>{step.label}</Text>
                  {isCurrent && <Text style={styles.stepDesc}>{step.desc}</Text>}
                </View>
                {isCurrent && (
                  <View style={styles.currentDot} />
                )}
              </View>
            );
          })}
        </View>

        {/* Restaurant + Order details */}
        <View style={[styles.detailCard, SHADOW.sm]}>
          <Text style={styles.sectionTitle}>Bestelldetails</Text>
          <View style={styles.detailRow}>
            <Ionicons name="restaurant-outline" size={16} color={COLORS.primary} />
            <Text style={styles.detailLabel}>Restaurant</Text>
            <Text style={styles.detailValue}>{order.restaurant_name}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="receipt-outline" size={16} color={COLORS.primary} />
            <Text style={styles.detailLabel}>Gesamt</Text>
            <Text style={[styles.detailValue, FONTS.bold]}>{order.total?.toFixed(2)} €</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="shield-checkmark-outline" size={16} color={COLORS.success} />
            <Text style={[styles.detailLabel, { color: COLORS.success }]}>Servicegebühr</Text>
            <Text style={[styles.detailValue, { color: COLORS.success }, FONTS.semibold]}>0,00 € ✓</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="star-outline" size={16} color={COLORS.warning} />
            <Text style={styles.detailLabel}>Punkte verdient</Text>
            <Text style={[styles.detailValue, { color: COLORS.warning }]}>+{order.loyalty_points_earned}</Text>
          </View>

          {/* Items */}
          <View style={styles.itemsDivider} />
          {order.items?.map((item, i) => (
            <View key={i} style={styles.orderItem}>
              <Text style={styles.itemQty}>{item.quantity}×</Text>
              <Text style={[styles.itemName, { flex: 1 }]}>{item.name}</Text>
              <Text style={styles.itemPrice}>{(item.price * item.quantity).toFixed(2)} €</Text>
            </View>
          ))}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          {['pending', 'confirmed'].includes(order.status) && (
            <Button title="Bestellung stornieren" onPress={handleCancel} variant="danger" size="md" icon="close-circle-outline" />
          )}
          {order.status === 'delivered' && (
            <Button title="Bewertung schreiben" onPress={() => router.push(`/review/${order.restaurant_id}?order_id=${id}`)} variant="outline" icon="star-outline" />
          )}
          <Button title="Zurück zur Startseite" onPress={() => router.replace('/')} variant="secondary" icon="home-outline" />
          {order.status === 'delivered' && (
            <Button title="Erneut bestellen" onPress={() => router.push(`/restaurant/${order.restaurant_id}`)} icon="refresh-outline" />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', padding: SPACING.lg, paddingTop: 52, backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  headerTitle: { fontSize: 17, color: COLORS.text, ...FONTS.bold },
  homeBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  etaCard: { backgroundColor: COLORS.primary, borderRadius: RADIUS.xl, padding: SPACING.xl, flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 16 },
  etaPulse: { width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  etaTime: { fontSize: 22, color: '#fff', ...FONTS.bold },
  etaLabel: { fontSize: 12, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  cancelCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.xl, flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 16, borderLeftWidth: 4, borderLeftColor: COLORS.error },
  deliveredCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.xl, flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 16, borderLeftWidth: 4, borderLeftColor: COLORS.success },
  timelineCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.xl, marginBottom: 16 },
  sectionTitle: { fontSize: 16, color: COLORS.text, marginBottom: 16, ...FONTS.bold },
  timelineStep: { flexDirection: 'row', alignItems: 'flex-start', paddingLeft: 8, marginBottom: 20, position: 'relative' },
  timelineLine: { position: 'absolute', left: 22, top: 28, width: 2, height: 28, backgroundColor: COLORS.border },
  stepIcon: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center', marginRight: 14, flexShrink: 0 },
  stepContent: { flex: 1, paddingTop: 4 },
  stepLabel: { fontSize: 14, color: COLORS.textMuted, ...FONTS.medium },
  stepDesc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  currentDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary, alignSelf: 'center' },
  detailCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.xl, marginBottom: 16 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  detailLabel: { flex: 1, fontSize: 13, color: COLORS.textSecondary },
  detailValue: { fontSize: 14, color: COLORS.text },
  itemsDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: 10 },
  orderItem: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  itemQty: { fontSize: 13, color: COLORS.textSecondary, ...FONTS.semibold, minWidth: 22 },
  itemName: { fontSize: 13, color: COLORS.text },
  itemPrice: { fontSize: 13, color: COLORS.text, ...FONTS.medium },
  actions: { gap: 10 },
});
