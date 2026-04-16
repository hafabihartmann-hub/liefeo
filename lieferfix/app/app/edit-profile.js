import React, { useState } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity,
  StyleSheet, Alert, KeyboardAvoidingView, Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/context/AppContext';
import { authApi } from '../src/services/api';
import { Button, Card } from '../src/components/UI';
import { COLORS, SPACING, RADIUS, FONTS, SHADOW } from '../src/utils/theme';

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [loading, setLoading] = useState(false);

  // Address form
  const [showAddAddr, setShowAddAddr] = useState(false);
  const [addrLabel, setAddrLabel] = useState('');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrZip, setAddrZip] = useState('');
  const [addrLoading, setAddrLoading] = useState(false);

  const saveProfile = async () => {
    if (!name.trim()) { Alert.alert('Name erforderlich'); return; }
    setLoading(true);
    try {
      await authApi.updateProfile({ name: name.trim(), phone: phone.trim() });
      setUser(u => ({ ...u, name: name.trim(), phone: phone.trim() }));
      Alert.alert('✅ Gespeichert', 'Dein Profil wurde aktualisiert.', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (e) { Alert.alert('Fehler', e.message); }
    finally { setLoading(false); }
  };

  const addAddress = async () => {
    if (!addrLabel || !addrStreet || !addrCity || !addrZip) {
      Alert.alert('Alle Felder ausfüllen'); return;
    }
    setAddrLoading(true);
    try {
      const res = await authApi.addAddress({
        label: addrLabel, street: addrStreet, city: addrCity, zip: addrZip,
        is_default: !user?.addresses?.length
      });
      setUser(u => ({ ...u, addresses: [...(u.addresses || []), res.data] }));
      setShowAddAddr(false);
      setAddrLabel(''); setAddrStreet(''); setAddrCity(''); setAddrZip('');
      Alert.alert('✅ Adresse gespeichert');
    } catch (e) { Alert.alert('Fehler', e.message); }
    finally { setAddrLoading(false); }
  };

  const deleteAddress = (id) => {
    Alert.alert('Adresse löschen?', '', [
      { text: 'Abbrechen' },
      { text: 'Löschen', style: 'destructive', onPress: async () => {
        try {
          await authApi.deleteAddress(id);
          setUser(u => ({ ...u, addresses: u.addresses.filter(a => a.id !== id) }));
        } catch (e) { Alert.alert('Fehler', e.message); }
      }}
    ]);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profil bearbeiten</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: SPACING.lg, paddingBottom: 60, gap: 16 }} showsVerticalScrollIndicator={false}>

        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()}</Text>
          </View>
          <Text style={{ fontSize: 13, color: COLORS.textSecondary }}>Profilbild (bald verfügbar)</Text>
        </View>

        {/* Profile fields */}
        <Card>
          <Text style={styles.sectionTitle}>Persönliche Daten</Text>
          <View style={styles.field}>
            <Text style={styles.label}>Name</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Vor- und Nachname" placeholderTextColor={COLORS.textMuted} />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>E-Mail</Text>
            <TextInput style={[styles.input, { opacity: 0.5 }]} value={user?.email} editable={false} />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Telefon</Text>
            <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="+49 151 ..." keyboardType="phone-pad" placeholderTextColor={COLORS.textMuted} />
          </View>
          <Button title="Speichern" onPress={saveProfile} loading={loading} style={{ marginTop: 8 }} />
        </Card>

        {/* Addresses */}
        <Card>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Lieferadressen</Text>
            <TouchableOpacity onPress={() => setShowAddAddr(!showAddAddr)} style={styles.addBtn}>
              <Ionicons name={showAddAddr ? 'close' : 'add'} size={18} color={COLORS.primary} />
              <Text style={{ fontSize: 13, color: COLORS.primary, ...FONTS.medium }}>{showAddAddr ? 'Abbrechen' : 'Neue Adresse'}</Text>
            </TouchableOpacity>
          </View>

          {/* Existing addresses */}
          {user?.addresses?.length > 0 ? user.addresses.map(addr => (
            <View key={addr.id} style={styles.addrRow}>
              <View style={[styles.addrIcon, addr.is_default && { backgroundColor: '#FFF0EB' }]}>
                <Ionicons name={addr.label === 'Büro' ? 'briefcase-outline' : 'home-outline'} size={18} color={addr.is_default ? COLORS.primary : COLORS.textSecondary} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={[{ fontSize: 14, color: COLORS.text }, FONTS.semibold]}>{addr.label}</Text>
                  {addr.is_default === 1 && (
                    <View style={styles.defaultBadge}><Text style={{ fontSize: 10, color: COLORS.primary, ...FONTS.semibold }}>Standard</Text></View>
                  )}
                </View>
                <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>{addr.street}, {addr.zip} {addr.city}</Text>
              </View>
              <TouchableOpacity onPress={() => deleteAddress(addr.id)} style={{ padding: 4 }}>
                <Ionicons name="trash-outline" size={18} color={COLORS.error} />
              </TouchableOpacity>
            </View>
          )) : (
            <Text style={{ fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', paddingVertical: 12 }}>Noch keine Adressen gespeichert</Text>
          )}

          {/* Add address form */}
          {showAddAddr && (
            <View style={styles.addAddrForm}>
              <View style={{ height: 1, backgroundColor: COLORS.border, marginBottom: 14 }} />
              <Text style={[{ fontSize: 14, color: COLORS.text, marginBottom: 10 }, FONTS.semibold]}>Neue Adresse</Text>
              {[
                { placeholder: 'Bezeichnung (z.B. Zuhause, Büro)', val: addrLabel, set: setAddrLabel },
                { placeholder: 'Straße und Hausnummer', val: addrStreet, set: setAddrStreet },
                { placeholder: 'Stadt', val: addrCity, set: setAddrCity },
                { placeholder: 'Postleitzahl', val: addrZip, set: setAddrZip, keyboard: 'numeric' },
              ].map(f => (
                <TextInput key={f.placeholder} style={styles.input} placeholder={f.placeholder} placeholderTextColor={COLORS.textMuted}
                  value={f.val} onChangeText={f.set} keyboardType={f.keyboard || 'default'} />
              ))}
              <Button title="Adresse speichern" onPress={addAddress} loading={addrLoading} size="md" style={{ marginTop: 8 }} />
            </View>
          )}
        </Card>

        {/* Account info */}
        <Card>
          <Text style={styles.sectionTitle}>Konto-Info</Text>
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={16} color={COLORS.textSecondary} />
            <Text style={styles.infoLabel}>Mitglied seit</Text>
            <Text style={styles.infoValue}>{user?.created_at ? new Date(user.created_at).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' }) : '—'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="star-outline" size={16} color={COLORS.warning} />
            <Text style={styles.infoLabel}>Treuepunkte</Text>
            <Text style={[styles.infoValue, { color: COLORS.warning, ...FONTS.bold }]}>{user?.loyalty_points || 0}</Text>
          </View>
        </Card>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.lg, paddingTop: 52, backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  headerTitle: { fontSize: 17, color: COLORS.text, ...FONTS.bold },
  avatarSection: { alignItems: 'center', gap: 8, paddingVertical: 8 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 24, color: '#fff', ...FONTS.bold },
  sectionTitle: { fontSize: 15, color: COLORS.text, marginBottom: 14, ...FONTS.semibold },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  field: { marginBottom: 10 },
  label: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 4, ...FONTS.medium },
  input: { backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.md, padding: SPACING.md, fontSize: 14, color: COLORS.text, marginBottom: 4 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  addrRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  addrIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  defaultBadge: { backgroundColor: '#FFF0EB', borderRadius: RADIUS.full, paddingHorizontal: 6, paddingVertical: 1 },
  addAddrForm: { marginTop: 4, gap: 8 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  infoLabel: { flex: 1, fontSize: 13, color: COLORS.textSecondary },
  infoValue: { fontSize: 13, color: COLORS.text, ...FONTS.medium },
});
