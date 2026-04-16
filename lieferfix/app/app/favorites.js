import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { restaurantApi } from '../src/services/api';
import { RestaurantCard, LoadingSpinner } from '../src/components/UI';
import { COLORS, SPACING, FONTS } from '../src/utils/theme';
export default function FavoritesScreen() {
  const router = useRouter();
  const [favs, setFavs] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { load(); }, []);
  const load = async () => { try { const r = await restaurantApi.favorites(); setFavs(r.data); } catch {} finally { setLoading(false); } };
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <View style={{ padding: SPACING.lg, paddingTop: 52, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: COLORS.border, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="chevron-back" size={24} color={COLORS.text} /></TouchableOpacity>
        <Text style={{ fontSize: 20, color: COLORS.text, ...FONTS.bold }}>Favoriten</Text>
      </View>
      {loading ? <LoadingSpinner /> : (
        <FlatList data={favs} keyExtractor={r => r.id} contentContainerStyle={{ padding: SPACING.lg, paddingBottom: 60 }}
          renderItem={({ item }) => <RestaurantCard restaurant={item} onPress={() => router.push(`/restaurant/${item.id}`)} />}
          ListEmptyComponent={<View style={{ alignItems: 'center', marginTop: 60 }}><Ionicons name="heart-outline" size={56} color={COLORS.border} /><Text style={{ color: COLORS.textSecondary, marginTop: 12 }}>Noch keine Favoriten</Text></View>}
        />
      )}
    </View>
  );
}
