import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING, RADIUS, FONTS, SHADOW } from '../src/utils/theme';
import { Button } from '../src/components/UI';
export default function ReservationConfirmScreen() {
  const router = useRouter();
  const { code, name, date, time, party } = useLocalSearchParams();
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
      <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#E8F5E9', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
        <Ionicons name="checkmark-circle" size={48} color={COLORS.success} />
      </View>
      <Text style={{ fontSize: 24, color: COLORS.text, textAlign: 'center', marginBottom: 8, ...FONTS.bold }}>Reservierung bestätigt!</Text>
      <Text style={{ fontSize: 15, color: COLORS.textSecondary, textAlign: 'center', marginBottom: 28 }}>Dein Tisch ist reserviert. Zeig den Code beim Eintreten vor.</Text>
      <View style={{ backgroundColor: '#fff', borderRadius: RADIUS.xl, padding: 24, width: '100%', alignItems: 'center', ...SHADOW.md, gap: 12 }}>
        <Text style={{ fontSize: 13, color: COLORS.textSecondary }}>Bestätigungscode</Text>
        <Text style={{ fontSize: 32, color: COLORS.primary, letterSpacing: 4, ...FONTS.bold }}>{code}</Text>
        <View style={{ width: '100%', height: 1, backgroundColor: COLORS.border }} />
        {[['Restaurant', name], ['Datum', new Date(date).toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: 'long' })], ['Uhrzeit', `${time} Uhr`], ['Personen', `${party} Personen`]].map(([label, value]) => (
          <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%' }}>
            <Text style={{ fontSize: 13, color: COLORS.textSecondary }}>{label}</Text>
            <Text style={{ fontSize: 13, color: COLORS.text, ...FONTS.semibold }}>{value}</Text>
          </View>
        ))}
      </View>
      <View style={{ width: '100%', gap: 10, marginTop: 24 }}>
        <Button title="Zur Startseite" onPress={() => router.replace('/')} />
        <Button title="Meine Reservierungen" onPress={() => router.replace('/profile')} variant="outline" />
      </View>
    </View>
  );
}
