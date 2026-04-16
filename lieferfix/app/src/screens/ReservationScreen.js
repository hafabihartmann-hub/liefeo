import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, TextInput
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { reservationApi, restaurantApi } from '../services/api';
import { useAuth } from '../context/AppContext';
import { Button, LoadingSpinner, Card } from '../components/UI';
import { COLORS, SPACING, RADIUS, FONTS, SHADOW } from '../utils/theme';

const PARTY_SIZES = [1, 2, 3, 4, 5, 6, 7, 8];

function formatDate(d) {
  return d.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: 'short' });
}

function getNextDays(n = 14) {
  const days = [];
  for (let i = 0; i < n; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    days.push(d);
  }
  return days;
}

export default function ReservationScreen() {
  const { id: restaurantId } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState(null);
  const [step, setStep] = useState(1); // 1=date/time/party, 2=confirm
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [partySize, setPartySize] = useState(2);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [specialRequests, setSpecialRequests] = useState('');
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const days = getNextDays();

  useEffect(() => { loadRestaurant(); }, []);
  useEffect(() => { if (selectedDate) loadSlots(); }, [selectedDate]);

  const loadRestaurant = async () => {
    try {
      const res = await restaurantApi.get(restaurantId);
      setRestaurant(res.data);
    } catch (e) { Alert.alert('Fehler', e.message); }
    finally { setLoading(false); }
  };

  const loadSlots = async () => {
    setSlotsLoading(true);
    setSelectedTime(null);
    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      const res = await reservationApi.availability(restaurantId, dateStr);
      setAvailableSlots(res.data.available_times || []);
    } catch (e) { setAvailableSlots([]); }
    finally { setSlotsLoading(false); }
  };

  const handleBook = async () => {
    if (!user) { router.push('/auth/login'); return; }
    setBookingLoading(true);
    try {
      const res = await reservationApi.create({
        restaurant_id: restaurantId,
        date: selectedDate.toISOString().split('T')[0],
        time: selectedTime,
        party_size: partySize,
        special_requests: specialRequests || null,
      });
      router.replace(`/reservation-confirm?code=${res.data.confirmation_code}&name=${encodeURIComponent(restaurant.name)}&date=${selectedDate.toISOString().split('T')[0]}&time=${selectedTime}&party=${partySize}`);
    } catch (e) {
      Alert.alert('Reservierung fehlgeschlagen', e.message);
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <LoadingSpinner text="Wird geladen..." />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => step === 2 ? setStep(1) : router.back()}>
          <Ionicons name="chevron-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tisch reservieren</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Progress */}
      <View style={styles.progress}>
        {[1, 2].map(s => (
          <View key={s} style={[styles.progressStep, step >= s && { backgroundColor: COLORS.primary }]}>
            <Text style={[{ fontSize: 12, color: step >= s ? '#fff' : COLORS.textMuted }, FONTS.bold]}>{s}</Text>
          </View>
        ))}
        <View style={[styles.progressLine, step >= 2 && { backgroundColor: COLORS.primary }]} />
      </View>

      <ScrollView contentContainerStyle={{ padding: SPACING.lg, paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        {/* Restaurant name */}
        <View style={styles.restHeader}>
          <Ionicons name="restaurant-outline" size={20} color={COLORS.primary} />
          <Text style={[{ fontSize: 17, color: COLORS.text }, FONTS.bold]}>{restaurant?.name}</Text>
        </View>

        {step === 1 && (
          <>
            {/* Party size */}
            <Card style={{ marginBottom: 16 }}>
              <Text style={styles.sectionTitle}>Personenanzahl</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {PARTY_SIZES.map(n => (
                  <TouchableOpacity key={n} onPress={() => setPartySize(n)}
                    style={[styles.partyBtn, partySize === n && styles.partyBtnActive]}>
                    <Ionicons name="person" size={14} color={partySize === n ? '#fff' : COLORS.textSecondary} />
                    <Text style={[{ fontSize: 14 }, FONTS.semibold, partySize === n ? { color: '#fff' } : { color: COLORS.text }]}>{n}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </Card>

            {/* Date picker */}
            <Card style={{ marginBottom: 16 }}>
              <Text style={styles.sectionTitle}>Datum wählen</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {days.map((d, i) => {
                  const isSelected = selectedDate?.toDateString() === d.toDateString();
                  const isToday = i === 0;
                  return (
                    <TouchableOpacity key={i} onPress={() => setSelectedDate(d)}
                      style={[styles.dateBtn, isSelected && styles.dateBtnActive]}>
                      <Text style={[styles.dateDayName, isSelected && { color: 'rgba(255,255,255,0.85)' }]}>
                        {isToday ? 'Heute' : d.toLocaleDateString('de-DE', { weekday: 'short' })}
                      </Text>
                      <Text style={[styles.dateNum, isSelected && { color: '#fff' }]}>
                        {d.getDate()}
                      </Text>
                      <Text style={[styles.dateMonth, isSelected && { color: 'rgba(255,255,255,0.85)' }]}>
                        {d.toLocaleDateString('de-DE', { month: 'short' })}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </Card>

            {/* Time slots */}
            {selectedDate && (
              <Card style={{ marginBottom: 16 }}>
                <Text style={styles.sectionTitle}>Uhrzeit wählen</Text>
                {slotsLoading ? (
                  <Text style={{ color: COLORS.textSecondary, textAlign: 'center', padding: 16 }}>Verfügbare Zeiten werden geladen...</Text>
                ) : availableSlots.length === 0 ? (
                  <Text style={{ color: COLORS.textSecondary, textAlign: 'center', padding: 16 }}>Keine freien Zeiten an diesem Tag</Text>
                ) : (
                  <View style={styles.slotsGrid}>
                    {availableSlots.map(slot => (
                      <TouchableOpacity key={slot.time} onPress={() => slot.available && setSelectedTime(slot.time)}
                        disabled={!slot.available}
                        style={[styles.timeSlot, selectedTime === slot.time && styles.timeSlotActive, !slot.available && styles.timeSlotUnavailable]}>
                        <Text style={[styles.timeSlotText, selectedTime === slot.time && { color: '#fff' }, !slot.available && { color: COLORS.textMuted }]}>
                          {slot.time}
                        </Text>
                        {!slot.available && <Text style={{ fontSize: 9, color: COLORS.textMuted }}>Belegt</Text>}
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </Card>
            )}

            <Button
              title="Weiter zur Bestätigung"
              onPress={() => setStep(2)}
              disabled={!selectedDate || !selectedTime}
              icon="arrow-forward-outline"
              size="lg"
            />
          </>
        )}

        {step === 2 && (
          <>
            {/* Summary */}
            <Card style={{ marginBottom: 16 }}>
              <Text style={styles.sectionTitle}>Zusammenfassung</Text>
              {[
                { icon: 'people-outline', label: 'Personen', value: `${partySize} Personen` },
                { icon: 'calendar-outline', label: 'Datum', value: formatDate(selectedDate) },
                { icon: 'time-outline', label: 'Uhrzeit', value: selectedTime },
                { icon: 'restaurant-outline', label: 'Restaurant', value: restaurant?.name },
              ].map(row => (
                <View key={row.label} style={styles.summaryRow}>
                  <Ionicons name={row.icon} size={16} color={COLORS.primary} />
                  <Text style={styles.summaryLabel}>{row.label}</Text>
                  <Text style={[styles.summaryValue, FONTS.semibold]}>{row.value}</Text>
                </View>
              ))}
            </Card>

            {/* Special requests */}
            <Card style={{ marginBottom: 16 }}>
              <Text style={styles.sectionTitle}>Besondere Wünsche (optional)</Text>
              <TextInput
                style={styles.textArea}
                placeholder="z.B. Fensterplatz, Geburtstagstorte, Kinderstuhl..."
                placeholderTextColor={COLORS.textMuted}
                value={specialRequests}
                onChangeText={setSpecialRequests}
                multiline numberOfLines={3}
              />
            </Card>

            {/* Info box */}
            <View style={styles.infoBox}>
              <Ionicons name="information-circle-outline" size={18} color={COLORS.info} />
              <Text style={{ fontSize: 12, color: COLORS.info, flex: 1, lineHeight: 17 }}>
                Kostenlose Reservierung. Du erhältst einen Bestätigungscode. Bitte 15 Min. vor deiner Reservierung erscheinen.
              </Text>
            </View>

            <Button
              title="Jetzt reservieren"
              onPress={handleBook}
              loading={bookingLoading}
              icon="checkmark-circle-outline"
              size="lg"
              style={{ marginTop: 8 }}
            />
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.lg, paddingTop: 52, backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  headerTitle: { fontSize: 17, color: COLORS.text, ...FONTS.bold },
  progress: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 0, padding: SPACING.lg, backgroundColor: COLORS.surface },
  progressStep: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  progressLine: { width: 60, height: 2, backgroundColor: COLORS.border, marginHorizontal: 6 },
  restHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  sectionTitle: { fontSize: 15, color: COLORS.text, marginBottom: 12, ...FONTS.semibold },
  partyBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 10 },
  partyBtnActive: { backgroundColor: COLORS.primary },
  dateBtn: { alignItems: 'center', backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 10, minWidth: 60 },
  dateBtnActive: { backgroundColor: COLORS.primary },
  dateDayName: { fontSize: 10, color: COLORS.textSecondary, ...FONTS.medium },
  dateNum: { fontSize: 18, color: COLORS.text, ...FONTS.bold },
  dateMonth: { fontSize: 10, color: COLORS.textSecondary },
  slotsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  timeSlot: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.md, alignItems: 'center' },
  timeSlotActive: { backgroundColor: COLORS.primary },
  timeSlotUnavailable: { backgroundColor: COLORS.surfaceAlt, opacity: 0.5 },
  timeSlotText: { fontSize: 13, color: COLORS.text, ...FONTS.medium },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  summaryLabel: { flex: 1, fontSize: 13, color: COLORS.textSecondary },
  summaryValue: { fontSize: 14, color: COLORS.text },
  textArea: { backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.md, padding: SPACING.md, fontSize: 14, color: COLORS.text, textAlignVertical: 'top', minHeight: 80 },
  infoBox: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', backgroundColor: '#EBF4FF', borderRadius: RADIUS.md, padding: 12, marginBottom: 8 },
});
