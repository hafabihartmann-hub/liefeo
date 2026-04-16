import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { orderApi } from '../services/api';
import { useAuth } from '../context/AppContext';
import { Button, Card } from '../components/UI';
import { COLORS, SPACING, RADIUS, FONTS, SHADOW } from '../utils/theme';

export default function GroupOrderScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [mode, setMode] = useState(null); // 'create' | 'join'
  const [joinCode, setJoinCode] = useState('');
  const [groupInfo, setGroupInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleJoin = async () => {
    if (!joinCode.trim()) return;
    setLoading(true);
    try {
      const res = await orderApi.getGroup(joinCode.trim().toUpperCase());
      setGroupInfo(res.data);
    } catch (e) {
      Alert.alert('Nicht gefunden', 'Dieser Code ist ungültig oder die Gruppe ist abgelaufen.');
    } finally {
      setLoading(false);
    }
  };

  const goToRestaurant = () => {
    if (groupInfo) router.push(`/restaurant/${groupInfo.restaurant_id}?group_id=${groupInfo.id}`);
  };

  if (!user) {
    return (
      <View style={styles.centered}>
        <Ionicons name="people-outline" size={56} color={COLORS.border} />
        <Text style={[{ fontSize: 18, color: COLORS.text, marginTop: 12 }, FONTS.bold]}>Anmeldung erforderlich</Text>
        <Button title="Anmelden" onPress={() => router.push('/auth/login')} style={{ marginTop: 16 }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sammelbestellung</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: SPACING.lg, gap: 16, paddingBottom: 60 }}>
        {/* Explainer */}
        <View style={[styles.explainerCard, SHADOW.sm]}>
          <Text style={styles.explainerTitle}>🍕 Gemeinsam bestellen, einzeln zahlen</Text>
          <Text style={styles.explainerText}>
            Erstelle eine Gruppe für dein Büro oder deine Freunde. Jeder wählt sein Essen selbst — alles kommt in einer Lieferung. Jeder zahlt nur für sein eigenes Essen.
          </Text>
          <View style={styles.stepsRow}>
            {['Gruppe erstellen', 'Code teilen', 'Jeder bestellt', 'Gemeinsam genießen'].map((s, i) => (
              <View key={i} style={styles.stepItem}>
                <View style={styles.stepNum}><Text style={[{ fontSize: 12, color: '#fff' }, FONTS.bold]}>{i + 1}</Text></View>
                <Text style={{ fontSize: 10, color: COLORS.textSecondary, textAlign: 'center' }}>{s}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Mode selector */}
        {!mode && (
          <View style={{ gap: 12 }}>
            <TouchableOpacity onPress={() => router.push('/')} style={[styles.modeCard, SHADOW.sm]}>
              <View style={[styles.modeIcon, { backgroundColor: '#FFF0EB' }]}>
                <Ionicons name="add-circle-outline" size={28} color={COLORS.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[{ fontSize: 16, color: COLORS.text }, FONTS.bold]}>Neue Gruppe erstellen</Text>
                <Text style={{ fontSize: 13, color: COLORS.textSecondary, marginTop: 3 }}>Restaurant wählen und Gruppe starten</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setMode('join')} style={[styles.modeCard, SHADOW.sm]}>
              <View style={[styles.modeIcon, { backgroundColor: '#EBF4FF' }]}>
                <Ionicons name="enter-outline" size={28} color={COLORS.info} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[{ fontSize: 16, color: COLORS.text }, FONTS.bold]}>Gruppe beitreten</Text>
                <Text style={{ fontSize: 13, color: COLORS.textSecondary, marginTop: 3 }}>Code eingeben und Essen auswählen</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>
        )}

        {/* Join mode */}
        {mode === 'join' && !groupInfo && (
          <Card>
            <Text style={styles.sectionTitle}>Gruppen-Code eingeben</Text>
            <Text style={{ fontSize: 13, color: COLORS.textSecondary, marginBottom: 12 }}>
              Lass dir den 6-stelligen Code vom Gruppenersteller geben.
            </Text>
            <TextInput
              style={styles.codeInput}
              placeholder="z.B. AB1C2D"
              placeholderTextColor={COLORS.textMuted}
              value={joinCode}
              onChangeText={v => setJoinCode(v.toUpperCase())}
              autoCapitalize="characters"
              maxLength={6}
            />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <Button title="Zurück" onPress={() => setMode(null)} variant="secondary" style={{ flex: 1 }} />
              <Button title="Suchen" onPress={handleJoin} loading={loading} style={{ flex: 1 }} disabled={joinCode.length < 6} />
            </View>
          </Card>
        )}

        {/* Group found */}
        {groupInfo && (
          <Card>
            <Text style={styles.sectionTitle}>Gruppe gefunden! 🎉</Text>
            <View style={styles.groupInfoRow}>
              <Ionicons name="restaurant-outline" size={16} color={COLORS.primary} />
              <Text style={{ fontSize: 14, color: COLORS.text, flex: 1 }}>{groupInfo.restaurant_name}</Text>
            </View>
            <View style={styles.groupInfoRow}>
              <Ionicons name="person-outline" size={16} color={COLORS.primary} />
              <Text style={{ fontSize: 14, color: COLORS.text }}>Erstellt von: {groupInfo.creator_name}</Text>
            </View>
            <View style={styles.groupInfoRow}>
              <Ionicons name="people-outline" size={16} color={COLORS.primary} />
              <Text style={{ fontSize: 14, color: COLORS.text }}>{groupInfo.participants?.length || 0} Teilnehmer bereits dabei</Text>
            </View>

            {groupInfo.participants?.length > 0 && (
              <View style={styles.participantList}>
                <Text style={[{ fontSize: 13, color: COLORS.textSecondary, marginBottom: 8 }, FONTS.medium]}>Bisherige Bestellungen:</Text>
                {groupInfo.participants.map((p, i) => (
                  <View key={i} style={styles.participantRow}>
                    <View style={styles.participantAvatar}>
                      <Text style={[{ fontSize: 11, color: '#fff' }, FONTS.bold]}>{p.user_name?.[0]?.toUpperCase()}</Text>
                    </View>
                    <Text style={{ fontSize: 13, color: COLORS.text, flex: 1 }}>{p.user_name}</Text>
                    <Text style={[{ fontSize: 13, color: COLORS.textSecondary }, FONTS.medium]}>{p.subtotal?.toFixed(2)} €</Text>
                  </View>
                ))}
              </View>
            )}

            <Button title="Mein Essen wählen" onPress={goToRestaurant} icon="arrow-forward-outline" style={{ marginTop: 12 }} />
          </Card>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.lg, paddingTop: 52, backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  headerTitle: { fontSize: 17, color: COLORS.text, ...FONTS.bold },
  explainerCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.xl },
  explainerTitle: { fontSize: 17, color: COLORS.text, marginBottom: 8, ...FONTS.bold },
  explainerText: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 19, marginBottom: 16 },
  stepsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  stepItem: { alignItems: 'center', gap: 6, flex: 1 },
  stepNum: { width: 26, height: 26, borderRadius: 13, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  modeCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.xl },
  modeIcon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: 16, color: COLORS.text, marginBottom: 8, ...FONTS.bold },
  codeInput: { backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.lg, padding: 16, fontSize: 22, color: COLORS.text, textAlign: 'center', letterSpacing: 6, ...FONTS.bold },
  groupInfoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  participantList: { backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.md, padding: SPACING.md, marginTop: 8 },
  participantRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  participantAvatar: { width: 26, height: 26, borderRadius: 13, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
});
