import React from 'react';
import { View, Text, Switch, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, FONTS, SHADOW } from '../src/utils/theme';
import { useState } from 'react';

const SETTINGS = [
  { key: 'order_updates', label: 'Bestellupdates', desc: 'Status deiner Bestellungen', icon: 'receipt-outline', default: true },
  { key: 'promotions', label: 'Aktionen & Angebote', desc: 'Rabatte und Gutscheine', icon: 'pricetag-outline', default: true },
  { key: 'reminders', label: 'Reservierungs-Erinnerungen', desc: '1 Stunde vor deiner Reservierung', icon: 'calendar-outline', default: true },
  { key: 'loyalty', label: 'Treuepunkte', desc: 'Wenn du Punkte verdienst oder eine Prämie bekommst', icon: 'star-outline', default: false },
  { key: 'group_order', label: 'Gruppenbestellungen', desc: 'Wenn jemand deiner Gruppe beitritt', icon: 'people-outline', default: true },
];

export default function NotificationsScreen() {
  const router = useRouter();
  const [settings, setSettings] = useState(
    Object.fromEntries(SETTINGS.map(s => [s.key, s.default]))
  );

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Benachrichtigungen</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: SPACING.lg, gap: 10, paddingBottom: 60 }}>
        {SETTINGS.map(s => (
          <View key={s.key} style={[styles.row, SHADOW.sm]}>
            <View style={styles.icon}>
              <Ionicons name={s.icon} size={20} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[{ fontSize: 15, color: COLORS.text }, FONTS.medium]}>{s.label}</Text>
              <Text style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 2 }}>{s.desc}</Text>
            </View>
            <Switch
              value={settings[s.key]}
              onValueChange={v => setSettings(prev => ({ ...prev, [s.key]: v }))}
              trackColor={{ false: COLORS.border, true: COLORS.primary + '80' }}
              thumbColor={settings[s.key] ? COLORS.primary : '#f4f3f4'}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.lg, paddingTop: 52, backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  headerTitle: { fontSize: 17, color: COLORS.text, ...FONTS.bold },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.lg },
  icon: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFF0EB', alignItems: 'center', justifyContent: 'center' },
});
