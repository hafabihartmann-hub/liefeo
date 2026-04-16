import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { restaurantApi } from '../../src/services/api';
import { Button } from '../../src/components/UI';
import { COLORS, SPACING, RADIUS, FONTS, SHADOW } from '../../src/utils/theme';
export default function ReviewScreen() {
  const { restaurantId, order_id } = useLocalSearchParams();
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    if (!rating) { Alert.alert('Bitte Sterne wählen'); return; }
    setLoading(true);
    try { await restaurantApi.addReview(restaurantId, { rating, comment, order_id }); Alert.alert('Danke!', 'Deine Bewertung wurde gespeichert.'); router.back(); }
    catch (e) { Alert.alert('Fehler', e.message); }
    finally { setLoading(false); }
  };
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <View style={{ padding: SPACING.lg, paddingTop: 52, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border }}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="close" size={24} color={COLORS.text} /></TouchableOpacity>
        <Text style={{ fontSize: 17, color: COLORS.text, ...FONTS.bold }}>Bewertung schreiben</Text>
      </View>
      <View style={{ padding: SPACING.lg, gap: 20 }}>
        <Text style={{ fontSize: 16, color: COLORS.text, textAlign: 'center', ...FONTS.semibold }}>Wie war dein Essen?</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10 }}>
          {[1,2,3,4,5].map(n => (
            <TouchableOpacity key={n} onPress={() => setRating(n)}>
              <Ionicons name={n <= rating ? 'star' : 'star-outline'} size={40} color={n <= rating ? '#FFD700' : COLORS.border} />
            </TouchableOpacity>
          ))}
        </View>
        <TextInput style={{ backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: SPACING.lg, minHeight: 120, fontSize: 14, color: COLORS.text, textAlignVertical: 'top', ...SHADOW.sm }} placeholder="Erzähl anderen von deiner Erfahrung..." placeholderTextColor={COLORS.textMuted} value={comment} onChangeText={setComment} multiline />
        <Button title="Bewertung absenden" onPress={submit} loading={loading} disabled={!rating} />
      </View>
    </View>
  );
}
