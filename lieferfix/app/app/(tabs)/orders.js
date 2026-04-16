import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { orderApi } from '../../src/services/api';
import { useAuth } from '../../src/context/AppContext';
import { OrderStatusBadge, LoadingSpinner, Button } from '../../src/components/UI';
import { COLORS, SPACING, RADIUS, FONTS, SHADOW } from '../../src/utils/theme';

export default function OrdersScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (user) load(); else setLoading(false); }, [user]);

  const load = async () => {
    try { const r = await orderApi.list(); setOrders(r.data); }
    catch (e) { Alert.alert('Fehler', e.message); }
    finally { setLoading(false); }
  };

  if (!user) return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 }}>
      <Ionicons name="receipt-outline" size={64} color={COLORS.border} />
      <Text style={[{ fontSize: 18, color: COLORS.text, marginTop: 16, textAlign: 'center' }, FONTS.bold]}>Bestellungen anzeigen</Text>
      <Text style={{ fontSize: 14, color: COLORS.textSecondary, marginTop: 8, textAlign: 'center' }}>Melde dich an, um deine Bestellhistorie zu sehen.</Text>
      <Button title="Anmelden" onPress={() => router.push('/auth/login')} style={{ marginTop: 20 }} />
    </View>
  );

  if (loading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Meine Bestellungen</Text>
      </View>
      {orders.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="receipt-outline" size={56} color={COLORS.border} />
          <Text style={[{ fontSize: 16, color: COLORS.textSecondary, marginTop: 12 }]}>Noch keine Bestellungen</Text>
          <Button title="Jetzt bestellen" onPress={() => router.push('/')} style={{ marginTop: 16 }} />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={o => o.id}
          contentContainerStyle={{ padding: SPACING.lg, paddingBottom: 80 }}
          refreshing={loading}
          onRefresh={load}
          renderItem={({ item: o }) => (
            <TouchableOpacity onPress={() => router.push(`/order-tracking/${o.id}`)} style={[styles.orderCard, SHADOW.sm]}>
              {o.restaurant_image ? (
                <Image source={{ uri: o.restaurant_image }} style={styles.img} />
              ) : (
                <View style={[styles.img, { backgroundColor: COLORS.surfaceAlt, alignItems: 'center', justifyContent: 'center' }]}>
                  <Ionicons name="restaurant-outline" size={24} color={COLORS.textMuted} />
                </View>
              )}
              <View style={{ flex: 1, paddingLeft: 12, paddingRight: 4, justifyContent: 'center' }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={[{ fontSize: 15, color: COLORS.text, flex: 1 }, FONTS.semibold]} numberOfLines={1}>{o.restaurant_name}</Text>
                  <OrderStatusBadge status={o.status} />
                </View>
                <Text style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 3 }} numberOfLines={1}>
                  {o.items?.map(i => `${i.quantity}× ${i.name}`).join(', ')}
                </Text>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                  <Text style={[{ fontSize: 15, color: COLORS.text }, FONTS.bold]}>{o.total?.toFixed(2)} €</Text>
                  <Text style={{ fontSize: 11, color: COLORS.textMuted }}>{new Date(o.created_at).toLocaleDateString('de-DE')}</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} style={{ alignSelf: 'center' }} />
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: SPACING.lg, paddingTop: 52, backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  title: { fontSize: 24, color: COLORS.text, ...FONTS.bold },
  orderCard: { flexDirection: 'row', backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, overflow: 'hidden', marginBottom: 10 },
  img: { width: 80, height: 80 },
});
