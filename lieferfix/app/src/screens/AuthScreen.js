import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Alert, KeyboardAvoidingView, Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AppContext';
import { Button } from '../components/UI';
import { COLORS, SPACING, RADIUS, FONTS, SHADOW } from '../utils/theme';

export default function AuthScreen() {
  const router = useRouter();
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', name: '', phone: '' });

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = async () => {
    if (!form.email || !form.password) { Alert.alert('Fehlende Angaben', 'Bitte E-Mail und Passwort eingeben.'); return; }
    if (mode === 'register' && !form.name) { Alert.alert('Fehlende Angaben', 'Bitte deinen Namen eingeben.'); return; }
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email.trim(), form.password);
      } else {
        await register(form.email.trim(), form.password, form.name.trim(), form.phone.trim());
      }
      router.replace('/');
    } catch (e) {
      Alert.alert(mode === 'login' ? 'Anmeldung fehlgeschlagen' : 'Registrierung fehlgeschlagen', e.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => setForm({ email: 'demo@lieferfix.de', password: 'test1234', name: '', phone: '' });

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">

        {/* Hero */}
        <LinearGradient colors={[COLORS.primary, COLORS.primaryLight]} style={styles.hero}>
          <TouchableOpacity style={styles.skipBtn} onPress={() => router.replace('/')}>
            <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>Überspringen</Text>
          </TouchableOpacity>
          <View style={styles.logoContainer}>
            <View style={styles.logoCircle}>
              <Ionicons name="bicycle" size={40} color={COLORS.primary} />
            </View>
            <Text style={styles.logoText}>LieferFix</Text>
            <Text style={styles.logoSub}>Günstig. Schnell. Fair.</Text>
          </View>
          {/* USP chips */}
          <View style={styles.uspRow}>
            {['0% Servicegebühr', 'Treuepunkte', 'Tisch reservieren'].map(usp => (
              <View key={usp} style={styles.uspChip}>
                <Ionicons name="checkmark-circle" size={12} color="rgba(255,255,255,0.9)" />
                <Text style={styles.uspChipText}>{usp}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>

        {/* Form card */}
        <View style={styles.card}>
          {/* Tab switcher */}
          <View style={styles.tabSwitcher}>
            <TouchableOpacity onPress={() => setMode('login')} style={[styles.tab, mode === 'login' && styles.tabActive]}>
              <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>Anmelden</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setMode('register')} style={[styles.tab, mode === 'register' && styles.tabActive]}>
              <Text style={[styles.tabText, mode === 'register' && styles.tabTextActive]}>Registrieren</Text>
            </TouchableOpacity>
          </View>

          {mode === 'register' && (
            <>
              <InputField icon="person-outline" placeholder="Vor- und Nachname" value={form.name} onChangeText={v => set('name', v)} autoCapitalize="words" />
              <InputField icon="call-outline" placeholder="Telefonnummer (optional)" value={form.phone} onChangeText={v => set('phone', v)} keyboardType="phone-pad" />
            </>
          )}

          <InputField icon="mail-outline" placeholder="E-Mail-Adresse" value={form.email} onChangeText={v => set('email', v)} keyboardType="email-address" autoCapitalize="none" />

          <View style={styles.pwField}>
            <Ionicons name="lock-closed-outline" size={18} color={COLORS.textMuted} style={{ marginLeft: 14 }} />
            <TextInput
              style={styles.pwInput}
              placeholder="Passwort"
              placeholderTextColor={COLORS.textMuted}
              value={form.password}
              onChangeText={v => set('password', v)}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ marginRight: 14 }}>
              <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>

          <Button
            title={mode === 'login' ? 'Anmelden' : 'Konto erstellen & 50 Punkte erhalten'}
            onPress={handleSubmit}
            loading={loading}
            size="lg"
            style={{ marginTop: 8 }}
          />

          {mode === 'register' && (
            <Text style={styles.legalText}>
              Mit der Registrierung stimmst du unseren Nutzungsbedingungen und der Datenschutzerklärung zu.
            </Text>
          )}

          {/* Demo login hint */}
          {mode === 'login' && (
            <TouchableOpacity onPress={fillDemo} style={styles.demoHint}>
              <Ionicons name="flask-outline" size={14} color={COLORS.info} />
              <Text style={{ fontSize: 12, color: COLORS.info }}>Demo-Zugangsdaten einfügen</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function InputField({ icon, ...props }) {
  return (
    <View style={styles.inputField}>
      <Ionicons name={icon} size={18} color={COLORS.textMuted} style={{ marginLeft: 14 }} />
      <TextInput style={styles.inputText} placeholderTextColor={COLORS.textMuted} {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  hero: { paddingTop: 52, paddingHorizontal: SPACING.lg, paddingBottom: 32 },
  skipBtn: { alignSelf: 'flex-end', marginBottom: 16 },
  logoContainer: { alignItems: 'center', marginBottom: 20 },
  logoCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginBottom: 12, ...SHADOW.md },
  logoText: { fontSize: 32, color: '#fff', ...FONTS.bold },
  logoSub: { fontSize: 14, color: 'rgba(255,255,255,0.85)', marginTop: 4 },
  uspRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, flexWrap: 'wrap' },
  uspChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  uspChipText: { fontSize: 11, color: '#fff', ...FONTS.medium },
  card: { margin: SPACING.lg, backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: SPACING.xl, ...SHADOW.lg, gap: 12 },
  tabSwitcher: { flexDirection: 'row', backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.lg, padding: 4, marginBottom: 4 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: RADIUS.md },
  tabActive: { backgroundColor: COLORS.surface, ...SHADOW.sm },
  tabText: { fontSize: 14, color: COLORS.textSecondary, ...FONTS.medium },
  tabTextActive: { color: COLORS.primary, ...FONTS.semibold },
  inputField: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.lg, height: 50, gap: 8 },
  inputText: { flex: 1, fontSize: 15, color: COLORS.text, paddingRight: 14 },
  pwField: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.lg, height: 50 },
  pwInput: { flex: 1, fontSize: 15, color: COLORS.text, paddingHorizontal: 8 },
  legalText: { fontSize: 11, color: COLORS.textMuted, textAlign: 'center', lineHeight: 16 },
  demoHint: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 4 },
});
