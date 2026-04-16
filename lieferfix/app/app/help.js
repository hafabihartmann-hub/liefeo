import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, FONTS, SHADOW } from '../src/utils/theme';

const FAQS = [
  { q: 'Warum zahle ich keine Servicegebühr?', a: 'Bei LieferFix zahlen Endkunden 0% Servicegebühr. Restaurants zahlen nur 1% Provision — viel weniger als die 13–30% bei anderen Plattformen. So können wir günstigere Preise für alle anbieten.' },
  { q: 'Wie funktionieren Treuepunkte?', a: 'Du verdienst 1 Punkt pro ausgegebenem Euro. Punkte kannst du gegen Rabatte, kostenlose Lieferungen oder Gratis-Artikel einlösen. Der erste Schritt: 500 Punkte = 5€ Rabatt.' },
  { q: 'Kann ich eine Bestellung stornieren?', a: 'Ja, solange die Bestellung noch nicht bestätigt oder in Zubereitung ist. Öffne deine Bestellung → "Stornieren". Bereits verdiente Punkte werden zurückgezogen.' },
  { q: 'Wie funktioniert die Tischreservierung?', a: 'Wähle ein Restaurant mit Tisch-Symbol, gehe zu "Info" → "Tisch reservieren". Du bekommst einen Bestätigungscode. Zeig diesen beim Eintreten vor — kostenlos und ohne Kreditkarte.' },
  { q: 'Was ist eine Sammelbestellung?', a: 'Perfekt für Büros oder Freundesgruppen: Erstelle eine Gruppe, teile den 6-stelligen Code. Jeder wählt sein Essen selbst. Alles kommt in einer Lieferung, jeder zahlt nur für sein eigenes Essen.' },
  { q: 'Wie kann mein Restaurant auf LieferFix listen?', a: 'Schreibe uns eine E-Mail an restaurants@lieferfix.de. Wir richten deinen Account ein — kostenlos, nur 1% Provision pro Bestellung, kein monatlicher Grundpreis.' },
];

export default function HelpScreen() {
  const router = useRouter();
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hilfe & Support</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: SPACING.lg, gap: 16, paddingBottom: 60 }}>
        {/* Contact options */}
        <View style={[styles.contactCard, SHADOW.sm]}>
          <Text style={[{ fontSize: 16, color: COLORS.text, marginBottom: 14 }, FONTS.bold]}>Kontakt</Text>
          {[
            { icon: 'mail-outline', label: 'E-Mail', value: 'support@lieferfix.de', action: () => Linking.openURL('mailto:support@lieferfix.de') },
            { icon: 'logo-whatsapp', label: 'WhatsApp', value: '+49 89 12345678', action: () => Linking.openURL('https://wa.me/498912345678'), color: '#25D366' },
            { icon: 'chatbubble-outline', label: 'Live-Chat', value: 'Mo–Fr 9–21 Uhr', action: () => {} },
          ].map(c => (
            <TouchableOpacity key={c.label} onPress={c.action} style={styles.contactRow}>
              <View style={[styles.contactIcon, c.color && { backgroundColor: c.color + '20' }]}>
                <Ionicons name={c.icon} size={20} color={c.color || COLORS.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[{ fontSize: 14, color: COLORS.text }, FONTS.medium]}>{c.label}</Text>
                <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>{c.value}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        {/* FAQ */}
        <Text style={[{ fontSize: 17, color: COLORS.text }, FONTS.bold]}>Häufige Fragen</Text>
        {FAQS.map((faq, i) => (
          <TouchableOpacity key={i} onPress={() => setOpenFaq(openFaq === i ? null : i)}
            style={[styles.faqCard, SHADOW.sm]}>
            <View style={styles.faqHeader}>
              <Text style={[{ fontSize: 14, color: COLORS.text, flex: 1, lineHeight: 20 }, FONTS.medium]}>{faq.q}</Text>
              <Ionicons name={openFaq === i ? 'chevron-up' : 'chevron-down'} size={18} color={COLORS.textMuted} />
            </View>
            {openFaq === i && (
              <Text style={{ fontSize: 13, color: COLORS.textSecondary, marginTop: 10, lineHeight: 20 }}>{faq.a}</Text>
            )}
          </TouchableOpacity>
        ))}

        {/* Version */}
        <Text style={{ textAlign: 'center', fontSize: 12, color: COLORS.textMuted }}>LieferFix v1.0.0 · Gemacht mit ❤️ in München</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.lg, paddingTop: 52, backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  headerTitle: { fontSize: 17, color: COLORS.text, ...FONTS.bold },
  contactCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.lg },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  contactIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFF0EB', alignItems: 'center', justifyContent: 'center' },
  faqCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.lg },
  faqHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
});
