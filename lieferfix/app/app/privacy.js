import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, FONTS, SHADOW } from '../src/utils/theme';

const SECTIONS = [
  { title: 'Welche Daten wir erheben', content: 'Name, E-Mail-Adresse und Telefonnummer bei der Registrierung. Lieferadressen, die du manuell eingibst. Bestellhistorie und Bewertungen. Gerätedaten für Push-Benachrichtigungen (mit deiner Erlaubnis).' },
  { title: 'Wie wir deine Daten nutzen', content: 'Bestellungen verarbeiten und zustellen. Treuepunkte gutschreiben. Reservierungsbestätigungen senden. App-Erlebnis personalisieren (Empfehlungen basierend auf deiner Bestellhistorie).' },
  { title: 'Datenweitergabe', content: 'Wir geben deine Daten NUR an das jeweilige Restaurant weiter, bei dem du bestellst, und nur die für die Lieferung notwendigen Informationen. Wir verkaufen keine Daten an Dritte. Wir schalten keine personalisierte Werbung für externe Anbieter.' },
  { title: '0% Servicegebühr — unser Versprechen', content: 'Weil wir keine Daten verkaufen und kein aufwändiges Werbenetzwerk betreiben, können wir auf Servicegebühren verzichten. Unser Geschäftsmodell basiert auf fairen 1% Provision von Restaurants — nicht auf deinen Daten.' },
  { title: 'Deine Rechte (DSGVO)', content: 'Du hast das Recht auf Auskunft über gespeicherte Daten, Berichtigung falscher Daten, Löschung deines Kontos und aller Daten, Datenportabilität. Kontaktiere uns unter datenschutz@lieferfix.de.' },
];

export default function PrivacyScreen() {
  const router = useRouter();
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Datenschutz</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: SPACING.lg, gap: 14, paddingBottom: 60 }}>
        <View style={[styles.topBanner, SHADOW.sm]}>
          <Ionicons name="shield-checkmark" size={28} color={COLORS.success} />
          <View style={{ flex: 1 }}>
            <Text style={[{ fontSize: 16, color: COLORS.text }, FONTS.bold]}>Deine Daten. Deine Kontrolle.</Text>
            <Text style={{ fontSize: 13, color: COLORS.textSecondary, marginTop: 3 }}>LieferFix verkauft keine Nutzerdaten. Kein Tracking. Keine Werbung.</Text>
          </View>
        </View>
        {SECTIONS.map(s => (
          <View key={s.title} style={[styles.section, SHADOW.sm]}>
            <Text style={[{ fontSize: 15, color: COLORS.text, marginBottom: 8 }, FONTS.semibold]}>{s.title}</Text>
            <Text style={{ fontSize: 13, color: COLORS.textSecondary, lineHeight: 20 }}>{s.content}</Text>
          </View>
        ))}
        <Text style={{ textAlign: 'center', fontSize: 11, color: COLORS.textMuted }}>Stand: Januar 2025 · datenschutz@lieferfix.de</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.lg, paddingTop: 52, backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  headerTitle: { fontSize: 17, color: COLORS.text, ...FONTS.bold },
  topBanner: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#E8F5E9', borderRadius: RADIUS.lg, padding: SPACING.lg },
  section: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.lg },
});
