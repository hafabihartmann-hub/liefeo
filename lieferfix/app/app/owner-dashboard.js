import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert, Switch, FlatList
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/context/AppContext';
import { COLORS, SPACING, RADIUS, FONTS, SHADOW } from '../src/utils/theme';
import { LoadingSpinner, Stars, Button, OrderStatusBadge } from '../src/components/UI';
import api from '../src/services/api';

// Mock analytics data (would come from real API)
const MOCK_STATS = {
  today: { orders: 14, revenue: 312.50, avg_order: 22.32 },
  week: { orders: 97, revenue: 2140.80, avg_order: 22.07 },
  month: { orders: 389, revenue: 8621.40, avg_order: 22.16 },
  top_items: [
    { name: 'Margherita', count: 89, revenue: 1058.10 },
    { name: 'Diavola', count: 61, revenue: 847.90 },
    { name: 'Tiramisù', count: 52, revenue: 338.00 },
    { name: 'Carbonara', count: 48, revenue: 648.00 },
  ],
  hourly: [2, 1, 0, 0, 0, 0, 1, 3, 4, 5, 8, 12, 14, 10, 7, 6, 9, 14, 16, 12, 8, 5, 3, 2],
};

export default function OwnerDashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [tab, setTab] = useState('analytics');
  const [period, setPeriod] = useState('today');
  const [isOpen, setIsOpen] = useState(true);

  if (!user || (user.role !== 'restaurant_owner' && user.role !== 'superadmin')) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <Ionicons name="lock-closed-outline" size={56} color={COLORS.border} />
        <Text style={[{ fontSize: 18, color: COLORS.text, marginTop: 12, textAlign: 'center' }, FONTS.bold]}>
          Nur für Restaurantinhaber
        </Text>
        <Text style={{ fontSize: 14, color: COLORS.textSecondary, marginTop: 8, textAlign: 'center' }}>
          Du benötigst ein Restaurant-Konto um auf das Dashboard zuzugreifen.
        </Text>
        <Button title="Zurück" onPress={() => router.back()} style={{ marginTop: 20 }} variant="secondary" />
      </View>
    );
  }

  const stats = MOCK_STATS[period] || MOCK_STATS.today;
  const maxHourly = Math.max(...MOCK_STATS.hourly);

  const TABS = [
    { key: 'analytics', label: 'Analytics', icon: 'bar-chart-outline' },
    { key: 'orders', label: 'Bestellungen', icon: 'receipt-outline' },
    { key: 'menu', label: 'Menü', icon: 'restaurant-outline' },
    { key: 'settings', label: 'Einstellungen', icon: 'settings-outline' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={[{ fontSize: 17, color: '#fff' }, FONTS.bold]}>Restaurant Dashboard</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
            <View style={[styles.statusDot, { backgroundColor: isOpen ? '#4ADE80' : '#F87171' }]} />
            <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.85)' }}>{isOpen ? 'Geöffnet' : 'Geschlossen'}</Text>
          </View>
        </View>
        <Switch
          value={isOpen}
          onValueChange={setIsOpen}
          trackColor={{ false: 'rgba(255,255,255,0.3)', true: 'rgba(255,255,255,0.5)' }}
          thumbColor="#fff"
        />
      </View>

      {/* Tab bar */}
      <View style={styles.tabBar}>
        {TABS.map(t => (
          <TouchableOpacity key={t.key} onPress={() => setTab(t.key)} style={[styles.tab, tab === t.key && styles.tabActive]}>
            <Ionicons name={t.icon} size={16} color={tab === t.key ? COLORS.primary : COLORS.textMuted} />
            <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: SPACING.lg, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>

        {/* ANALYTICS TAB */}
        {tab === 'analytics' && (
          <>
            {/* Period picker */}
            <View style={styles.periodRow}>
              {[['today', 'Heute'], ['week', 'Woche'], ['month', 'Monat']].map(([key, label]) => (
                <TouchableOpacity key={key} onPress={() => setPeriod(key)}
                  style={[styles.periodBtn, period === key && styles.periodBtnActive]}>
                  <Text style={[styles.periodText, period === key && { color: '#fff' }]}>{label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* KPI cards */}
            <View style={styles.kpiRow}>
              {[
                { label: 'Bestellungen', value: stats.orders, icon: 'receipt-outline', color: COLORS.primary },
                { label: 'Umsatz', value: `${stats.revenue.toFixed(0)} €`, icon: 'cash-outline', color: COLORS.success },
                { label: 'Ø Bestellung', value: `${stats.avg_order.toFixed(2)} €`, icon: 'trending-up-outline', color: COLORS.info },
              ].map(kpi => (
                <View key={kpi.label} style={[styles.kpiCard, SHADOW.sm]}>
                  <View style={[styles.kpiIcon, { backgroundColor: kpi.color + '20' }]}>
                    <Ionicons name={kpi.icon} size={20} color={kpi.color} />
                  </View>
                  <Text style={[{ fontSize: 20, color: COLORS.text }, FONTS.bold]}>{kpi.value}</Text>
                  <Text style={{ fontSize: 11, color: COLORS.textSecondary }}>{kpi.label}</Text>
                </View>
              ))}
            </View>

            {/* Commission savings box */}
            <View style={[styles.savingsBanner, SHADOW.sm]}>
              <Ionicons name="shield-checkmark" size={24} color={COLORS.success} />
              <View style={{ flex: 1 }}>
                <Text style={[{ fontSize: 14, color: COLORS.text }, FONTS.bold]}>Du sparst mit LieferFix</Text>
                <Text style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 2 }}>
                  Bei Lieferando ({Math.round(stats.revenue * 0.25).toFixed(0)} €) statt bei uns ({Math.round(stats.revenue * 0.01).toFixed(0)} €)
                </Text>
              </View>
              <View>
                <Text style={[{ fontSize: 18, color: COLORS.success }, FONTS.bold]}>
                  +{Math.round(stats.revenue * 0.24).toFixed(0)} €
                </Text>
                <Text style={{ fontSize: 10, color: COLORS.success }}>gespart</Text>
              </View>
            </View>

            {/* Hourly chart */}
            <View style={[styles.chartCard, SHADOW.sm]}>
              <Text style={[{ fontSize: 15, color: COLORS.text, marginBottom: 14 }, FONTS.semibold]}>Bestellungen nach Uhrzeit (heute)</Text>
              <View style={styles.barChart}>
                {MOCK_STATS.hourly.map((v, h) => (
                  <View key={h} style={styles.barCol}>
                    <View style={[styles.bar, { height: Math.max(2, (v / maxHourly) * 80), backgroundColor: v > 10 ? COLORS.primary : v > 5 ? COLORS.primaryLight + '99' : COLORS.border }]} />
                    {h % 4 === 0 && <Text style={styles.barLabel}>{h}h</Text>}
                  </View>
                ))}
              </View>
            </View>

            {/* Top items */}
            <View style={[styles.chartCard, SHADOW.sm]}>
              <Text style={[{ fontSize: 15, color: COLORS.text, marginBottom: 14 }, FONTS.semibold]}>Beliebteste Gerichte</Text>
              {MOCK_STATS.top_items.map((item, i) => (
                <View key={item.name} style={styles.topItemRow}>
                  <View style={styles.topItemRank}>
                    <Text style={[{ fontSize: 12, color: i < 3 ? '#fff' : COLORS.textMuted }, FONTS.bold]}>{i + 1}</Text>
                  </View>
                  <Text style={[{ flex: 1, fontSize: 14, color: COLORS.text }, FONTS.medium]}>{item.name}</Text>
                  <Text style={{ fontSize: 12, color: COLORS.textSecondary, marginRight: 8 }}>{item.count}×</Text>
                  <Text style={[{ fontSize: 13, color: COLORS.success }, FONTS.semibold]}>{item.revenue.toFixed(0)} €</Text>
                </View>
              ))}
            </View>
          </>
        )}

        {/* ORDERS TAB */}
        {tab === 'orders' && (
          <View style={{ gap: 10 }}>
            <Text style={{ fontSize: 13, color: COLORS.textSecondary, marginBottom: 4 }}>Eingehende Bestellungen (Echtzeit in Produktion)</Text>
            {[
              { id: 'ORD-001', customer: 'Max M.', items: '2× Margherita, 1× Tiramisù', total: 30.30, status: 'preparing', time: 'vor 5 Min' },
              { id: 'ORD-002', customer: 'Lisa K.', items: '1× Diavola, 1× Carbonara', total: 27.80, status: 'confirmed', time: 'vor 12 Min' },
              { id: 'ORD-003', customer: 'Tom S.', items: '3× Margherita', total: 35.70, status: 'on_the_way', time: 'vor 23 Min' },
              { id: 'ORD-004', customer: 'Anna B.', items: '1× Caprese, 2× Pasta', total: 41.30, status: 'delivered', time: 'vor 1 Std' },
            ].map(o => (
              <View key={o.id} style={[styles.orderCard, SHADOW.sm]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                  <Text style={[{ fontSize: 14, color: COLORS.text }, FONTS.bold]}>{o.id}</Text>
                  <OrderStatusBadge status={o.status} />
                </View>
                <Text style={{ fontSize: 13, color: COLORS.text }}>{o.customer}</Text>
                <Text style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 2 }}>{o.items}</Text>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                  <Text style={{ fontSize: 11, color: COLORS.textMuted }}>{o.time}</Text>
                  <Text style={[{ fontSize: 15, color: COLORS.primary }, FONTS.bold]}>{o.total.toFixed(2)} €</Text>
                </View>
                {o.status === 'confirmed' && (
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                    <Button title="Annehmen" onPress={() => Alert.alert('Bestätigt!')} size="sm" style={{ flex: 1 }} />
                    <Button title="Ablehnen" onPress={() => Alert.alert('Abgelehnt')} size="sm" variant="danger" style={{ flex: 1 }} />
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* MENU TAB */}
        {tab === 'menu' && (
          <View style={{ gap: 12 }}>
            <Button title="+ Neues Gericht hinzufügen" onPress={() => Alert.alert('In Kürze verfügbar', 'Die Menü-Verwaltung wird bald freigeschalten.')} icon="add-circle-outline" />
            <View style={[styles.menuInfoBox, SHADOW.sm]}>
              <Ionicons name="information-circle-outline" size={18} color={COLORS.info} />
              <Text style={{ fontSize: 13, color: COLORS.info, flex: 1 }}>
                Gerichte, Preise und Verfügbarkeit können direkt hier geändert werden. Änderungen sind sofort für Kunden sichtbar.
              </Text>
            </View>
            {[
              { name: 'Margherita', price: 11.90, category: 'Pizza', available: true },
              { name: 'Diavola', price: 13.90, category: 'Pizza', available: true },
              { name: 'Carbonara', price: 13.50, category: 'Pasta', available: true },
              { name: 'Tiramisù', price: 6.50, category: 'Dessert', available: false },
            ].map(item => (
              <View key={item.name} style={[styles.menuItem, SHADOW.sm]}>
                <View style={{ flex: 1 }}>
                  <Text style={[{ fontSize: 14, color: COLORS.text }, FONTS.semibold]}>{item.name}</Text>
                  <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>{item.category}</Text>
                </View>
                <Text style={[{ fontSize: 15, color: COLORS.text, marginRight: 12 }, FONTS.bold]}>{item.price.toFixed(2)} €</Text>
                <Switch
                  value={item.available}
                  onValueChange={() => {}}
                  trackColor={{ false: COLORS.border, true: COLORS.primary + '80' }}
                  thumbColor={item.available ? COLORS.primary : '#f4f3f4'}
                />
              </View>
            ))}
          </View>
        )}

        {/* SETTINGS TAB */}
        {tab === 'settings' && (
          <View style={{ gap: 12 }}>
            {[
              { icon: 'storefront-outline', label: 'Restaurant-Profil bearbeiten', desc: 'Name, Beschreibung, Bild' },
              { icon: 'time-outline', label: 'Öffnungszeiten anpassen', desc: 'Mo–So, Feiertage' },
              { icon: 'bicycle-outline', label: 'Lieferzonen & Gebühren', desc: 'Postleitzahlen und Lieferkosten' },
              { icon: 'people-outline', label: 'Mitarbeiter-Zugänge', desc: 'Kassenpersonal, Fahrer' },
              { icon: 'chatbubble-outline', label: 'Kundenbewertungen verwalten', desc: 'Auf Bewertungen antworten' },
              { icon: 'stats-chart-outline', label: 'Detaillierter Bericht', desc: 'CSV-Export für Buchhaltung' },
            ].map(s => (
              <TouchableOpacity key={s.label} onPress={() => Alert.alert('In Kürze verfügbar')} style={[styles.settingRow, SHADOW.sm]}>
                <View style={styles.settingIcon}>
                  <Ionicons name={s.icon} size={20} color={COLORS.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[{ fontSize: 14, color: COLORS.text }, FONTS.medium]}>{s.label}</Text>
                  <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>{s.desc}</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
              </TouchableOpacity>
            ))}
          </View>
        )}

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', padding: SPACING.lg, paddingTop: 52, paddingBottom: 16, backgroundColor: COLORS.primary },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  tabBar: { flexDirection: 'row', backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  tab: { flex: 1, flexDirection: 'column', alignItems: 'center', paddingVertical: 10, gap: 3 },
  tabActive: { borderBottomWidth: 2, borderBottomColor: COLORS.primary },
  tabText: { fontSize: 10, color: COLORS.textMuted, ...FONTS.medium },
  tabTextActive: { color: COLORS.primary, ...FONTS.semibold },
  periodRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  periodBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border },
  periodBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  periodText: { fontSize: 13, color: COLORS.textSecondary, ...FONTS.medium },
  kpiRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  kpiCard: { flex: 1, backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md, alignItems: 'center', gap: 4 },
  kpiIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  savingsBanner: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#E8F5E9', borderRadius: RADIUS.lg, padding: SPACING.lg, marginBottom: 14 },
  chartCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.lg, marginBottom: 14 },
  barChart: { flexDirection: 'row', alignItems: 'flex-end', height: 90, gap: 2 },
  barCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: 90 },
  bar: { width: '80%', borderRadius: 2, minHeight: 2 },
  barLabel: { fontSize: 8, color: COLORS.textMuted, marginTop: 3 },
  topItemRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  topItemRank: { width: 24, height: 24, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  orderCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.lg },
  menuInfoBox: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', backgroundColor: '#EBF4FF', borderRadius: RADIUS.md, padding: 12 },
  menuItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.lg },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.lg },
  settingIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFF0EB', alignItems: 'center', justifyContent: 'center' },
});
