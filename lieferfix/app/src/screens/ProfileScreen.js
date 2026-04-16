import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AppContext';
import { orderApi, reservationApi, loyaltyApi } from '../services/api';
import { LoadingSpinner, OrderStatusBadge, Button, Stars } from '../components/UI';
import { COLORS, SPACING, RADIUS, FONTS, SHADOW } from '../utils/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loyalty, setLoyalty] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (user) loadTab(); }, [tab, user]);

  const loadTab = async () => {
    setLoading(true);
    try {
      if (tab === 'orders') { const r = await orderApi.list(); setOrders(r.data); }
      else if (tab === 'reservations') { const r = await reservationApi.list(); setReservations(r.data); }
      else if (tab === 'loyalty') { const r = await loyaltyApi.summary(); setLoyalty(r.data); }
    } catch (e) { Alert.alert('Fehler', e.message); }
    finally { setLoading(false); }
  };

  const handleLogout = () => {
    Alert.alert('Abmelden?', '', [{ text: 'Abbrechen' }, { text: 'Abmelden', style: 'destructive', onPress: () => { logout(); } }]);
  };

  if (!user) {
    return (
      <View style={styles.notLoggedIn}>
        <Ionicons name="person-circle-outline" size={80} color={COLORS.border} />
        <Text style={[{ fontSize: 20, color: COLORS.text, marginTop: 16 }, FONTS.bold]}>Nicht angemeldet</Text>
        <Text style={{ fontSize: 14, color: COLORS.textSecondary, marginTop: 8, textAlign: 'center' }}>Melde dich an, um deine Bestellungen, Reservierungen und Punkte zu sehen.</Text>
        <Button title="Anmelden / Registrieren" onPress={() => router.push('/auth/login')} style={{ marginTop: 24 }} />
      </View>
    );
  }

  const tabs = [
    { key: 'orders', label: 'Bestellungen', icon: 'receipt-outline' },
    { key: 'reservations', label: 'Reservierungen', icon: 'calendar-outline' },
    { key: 'loyalty', label: 'Punkte', icon: 'star-outline' },
    { key: 'settings', label: 'Einstellungen', icon: 'settings-outline' },
  ];

  return (
    <View style={styles.container}>
      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarInitials}>{user.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userEmail}>{user.email}</Text>
          <View style={styles.pointsPill}>
            <Ionicons name="star" size={12} color={COLORS.accent} />
            <Text style={[{ fontSize: 12, color: '#fff' }, FONTS.semibold]}>{user.loyalty_points} Punkte</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => router.push('/edit-profile')} style={styles.editBtn}>
          <Ionicons name="create-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabBar}>
        {tabs.map(t => (
          <TouchableOpacity key={t.key} onPress={() => setTab(t.key)} style={[styles.tab, tab === t.key && styles.tabActive]}>
            <Ionicons name={t.icon} size={16} color={tab === t.key ? COLORS.primary : COLORS.textSecondary} />
            <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? <LoadingSpinner /> : (
        <ScrollView contentContainerStyle={{ padding: SPACING.lg, paddingBottom: 80 }} showsVerticalScrollIndicator={false}>

          {/* ORDERS TAB */}
          {tab === 'orders' && (
            orders.length === 0
              ? <Empty icon="receipt-outline" text="Noch keine Bestellungen" />
              : orders.map(o => (
                <TouchableOpacity key={o.id} onPress={() => router.push(`/order-tracking/${o.id}`)}
                  style={[styles.orderCard, SHADOW.sm]}>
                  {o.restaurant_image && <Image source={{ uri: o.restaurant_image }} style={styles.orderImage} />}
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={[{ fontSize: 15, color: COLORS.text }, FONTS.semibold]}>{o.restaurant_name}</Text>
                      <OrderStatusBadge status={o.status} />
                    </View>
                    <Text style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 3 }} numberOfLines={1}>
                      {o.items?.map(i => `${i.quantity}× ${i.name}`).join(', ')}
                    </Text>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
                      <Text style={[{ fontSize: 14, color: COLORS.text }, FONTS.bold]}>{o.total?.toFixed(2)} €</Text>
                      <Text style={{ fontSize: 11, color: COLORS.textMuted }}>{new Date(o.created_at).toLocaleDateString('de-DE')}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
          )}

          {/* RESERVATIONS TAB */}
          {tab === 'reservations' && (
            reservations.length === 0
              ? <Empty icon="calendar-outline" text="Noch keine Reservierungen" />
              : reservations.map(rv => (
                <View key={rv.id} style={[styles.reservationCard, SHADOW.sm]}>
                  <View style={styles.reservationTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={[{ fontSize: 15, color: COLORS.text }, FONTS.bold]}>{rv.restaurant_name}</Text>
                      <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>{rv.restaurant_address}</Text>
                    </View>
                    <View style={[styles.statusPill, { backgroundColor: rv.status === 'pending' ? '#FFF8E1' : rv.status === 'cancelled' ? '#FFEBEE' : '#E8F5E9' }]}>
                      <Text style={[{ fontSize: 11 }, FONTS.semibold, { color: rv.status === 'pending' ? COLORS.warning : rv.status === 'cancelled' ? COLORS.error : COLORS.success }]}>
                        {rv.status === 'pending' ? 'Bestätigt' : rv.status === 'cancelled' ? 'Storniert' : 'Abgeschlossen'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.reservationDetails}>
                    <View style={styles.rvDetail}>
                      <Ionicons name="calendar-outline" size={14} color={COLORS.primary} />
                      <Text style={styles.rvDetailText}>{new Date(rv.date).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: 'long' })}</Text>
                    </View>
                    <View style={styles.rvDetail}>
                      <Ionicons name="time-outline" size={14} color={COLORS.primary} />
                      <Text style={styles.rvDetailText}>{rv.time} Uhr</Text>
                    </View>
                    <View style={styles.rvDetail}>
                      <Ionicons name="people-outline" size={14} color={COLORS.primary} />
                      <Text style={styles.rvDetailText}>{rv.party_size} Personen</Text>
                    </View>
                  </View>
                  <View style={styles.codeRow}>
                    <Ionicons name="qr-code-outline" size={14} color={COLORS.textSecondary} />
                    <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>Code: <Text style={[{ color: COLORS.text }, FONTS.bold]}>{rv.confirmation_code}</Text></Text>
                  </View>
                </View>
              ))
          )}

          {/* LOYALTY TAB */}
          {tab === 'loyalty' && loyalty && (
            <>
              {/* Points overview */}
              <View style={[styles.loyaltyCard, SHADOW.md]}>
                <View style={styles.loyaltyTop}>
                  <Ionicons name="star" size={32} color={COLORS.accent} />
                  <View>
                    <Text style={[{ fontSize: 36, color: '#fff' }, FONTS.bold]}>{loyalty.points}</Text>
                    <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)' }}>Verfügbare Punkte</Text>
                  </View>
                </View>
                <View style={styles.progressBarBg}>
                  <View style={[styles.progressBarFill, { width: `${(loyalty.next_reward_progress / 500) * 100}%` }]} />
                </View>
                <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.8)', marginTop: 6 }}>
                  Noch {500 - loyalty.next_reward_progress} Punkte bis zur nächsten Prämie
                </Text>
              </View>

              {/* Rewards */}
              <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Prämien einlösen</Text>
              {loyalty.rewards?.map(reward => (
                <View key={reward.id} style={[styles.rewardCard, SHADOW.sm]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[{ fontSize: 15, color: COLORS.text }, FONTS.semibold]}>{reward.name}</Text>
                    <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>{reward.points_required} Punkte</Text>
                  </View>
                  <Button
                    title={loyalty.points >= reward.points_required ? 'Einlösen' : `${reward.points_required} Pts.`}
                    disabled={loyalty.points < reward.points_required}
                    size="sm"
                    variant={loyalty.points >= reward.points_required ? 'primary' : 'secondary'}
                    onPress={async () => {
                      try {
                        await loyaltyApi.redeem(reward.id);
                        loadTab();
                        Alert.alert('✅ Eingelöst!', `${reward.name} wurde aktiviert.`);
                      } catch (e) { Alert.alert('Fehler', e.message); }
                    }}
                  />
                </View>
              ))}

              {/* History */}
              <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Verlauf</Text>
              {loyalty.transactions?.slice(0, 8).map((tx, i) => (
                <View key={i} style={[styles.txRow, SHADOW.sm]}>
                  <View style={[styles.txIcon, { backgroundColor: tx.points_delta > 0 ? '#E8F5E9' : '#FFEBEE' }]}>
                    <Ionicons name={tx.points_delta > 0 ? 'add-circle-outline' : 'remove-circle-outline'} size={18} color={tx.points_delta > 0 ? COLORS.success : COLORS.error} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[{ fontSize: 13, color: COLORS.text }, FONTS.medium]}>{tx.reason}</Text>
                    <Text style={{ fontSize: 11, color: COLORS.textMuted }}>{new Date(tx.created_at).toLocaleDateString('de-DE')}</Text>
                  </View>
                  <Text style={[{ fontSize: 14 }, FONTS.bold, { color: tx.points_delta > 0 ? COLORS.success : COLORS.error }]}>
                    {tx.points_delta > 0 ? '+' : ''}{tx.points_delta}
                  </Text>
                </View>
              ))}
            </>
          )}

          {/* SETTINGS TAB */}
          {tab === 'settings' && (
            <View style={{ gap: 10 }}>
              {[
                { icon: 'person-outline', label: 'Profil bearbeiten', route: '/edit-profile' },
                { icon: 'location-outline', label: 'Adressen verwalten', route: '/addresses' },
                { icon: 'heart-outline', label: 'Favoriten', route: '/favorites' },
                { icon: 'people-outline', label: 'Gruppenbestellung beitreten', route: '/group-order' },
                { icon: 'notifications-outline', label: 'Benachrichtigungen', route: '/notifications' },
                { icon: 'shield-outline', label: 'Datenschutz', route: '/privacy' },
                { icon: 'help-circle-outline', label: 'Hilfe & Support', route: '/help' },
                ...(user.role === 'restaurant_owner' ? [{ icon: 'storefront-outline', label: '🍽️ Restaurant Dashboard', route: '/owner-dashboard' }] : []),
              ].map(item => (
                <TouchableOpacity key={item.label} onPress={() => router.push(item.route)} style={[styles.settingRow, SHADOW.sm]}>
                  <View style={styles.settingIcon}>
                    <Ionicons name={item.icon} size={20} color={COLORS.primary} />
                  </View>
                  <Text style={[{ flex: 1, fontSize: 15, color: COLORS.text }, FONTS.medium]}>{item.label}</Text>
                  <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
                </TouchableOpacity>
              ))}

              <TouchableOpacity onPress={handleLogout} style={[styles.settingRow, SHADOW.sm, { borderLeftWidth: 3, borderLeftColor: COLORS.error }]}>
                <View style={[styles.settingIcon, { backgroundColor: '#FFEBEE' }]}>
                  <Ionicons name="log-out-outline" size={20} color={COLORS.error} />
                </View>
                <Text style={[{ flex: 1, fontSize: 15, color: COLORS.error }, FONTS.medium]}>Abmelden</Text>
              </TouchableOpacity>

              <Text style={{ textAlign: 'center', fontSize: 11, color: COLORS.textMuted, marginTop: 12 }}>
                LieferFix v1.0.0 · 0% Servicegebühr für alle ❤️
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

function Empty({ icon, text }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 40, gap: 10 }}>
      <Ionicons name={icon} size={48} color={COLORS.border} />
      <Text style={{ fontSize: 15, color: COLORS.textSecondary }}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  notLoggedIn: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  profileHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: SPACING.lg, paddingTop: 52, backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  avatarCircle: { width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  avatarInitials: { fontSize: 20, color: '#fff', ...FONTS.bold },
  userName: { fontSize: 17, color: COLORS.text, ...FONTS.bold },
  userEmail: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  pointsPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.primary, borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start', marginTop: 5 },
  editBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  tabBar: { paddingHorizontal: SPACING.lg, gap: 4, paddingVertical: 12, backgroundColor: COLORS.surface },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.full, backgroundColor: COLORS.surfaceAlt },
  tabActive: { backgroundColor: COLORS.primary + '15' },
  tabText: { fontSize: 12, color: COLORS.textSecondary, ...FONTS.medium },
  tabTextActive: { color: COLORS.primary, ...FONTS.semibold },
  orderCard: { flexDirection: 'row', backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, overflow: 'hidden', marginBottom: 10, gap: 12 },
  orderImage: { width: 80, height: 80 },
  reservationCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.lg, marginBottom: 10 },
  reservationTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, gap: 8 },
  statusPill: { borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' },
  reservationDetails: { flexDirection: 'row', gap: 16, flexWrap: 'wrap' },
  rvDetail: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rvDetailText: { fontSize: 13, color: COLORS.text },
  codeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: COLORS.border },
  loyaltyCard: { borderRadius: RADIUS.xl, padding: SPACING.xl, backgroundColor: COLORS.primary },
  loyaltyTop: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 16 },
  progressBarBg: { height: 6, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 3 },
  progressBarFill: { height: 6, backgroundColor: '#fff', borderRadius: 3 },
  sectionTitle: { fontSize: 16, color: COLORS.text, marginBottom: 10, ...FONTS.bold },
  rewardCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.lg, marginBottom: 8 },
  txRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: 8 },
  txIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.lg },
  settingIcon: { width: 38, height: 38, borderRadius: RADIUS.md, backgroundColor: '#FFF0EB', alignItems: 'center', justifyContent: 'center' },
});
