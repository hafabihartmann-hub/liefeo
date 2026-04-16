import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { restaurantApi } from '../../src/services/api';
import { RestaurantCard, LoadingSpinner } from '../../src/components/UI';
import { COLORS, SPACING, RADIUS, FONTS } from '../../src/utils/theme';

const QUICK_SEARCHES = ['Pizza', 'Sushi', 'Burger', 'Döner', 'Vegan', 'Pasta', 'Asiatisch'];

export default function SearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const search = async (q) => {
    if (!q.trim()) { setResults([]); setSearched(false); return; }
    setLoading(true);
    setSearched(true);
    try {
      const res = await restaurantApi.list({ search: q });
      setResults(res.data);
    } catch {}
    finally { setLoading(false); }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Suche</Text>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={COLORS.textMuted} />
          <TextInput
            style={styles.input}
            placeholder="Restaurant oder Küche suchen..."
            placeholderTextColor={COLORS.textMuted}
            value={query}
            onChangeText={q => { setQuery(q); search(q); }}
            autoFocus
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => { setQuery(''); setResults([]); setSearched(false); }}>
              <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>
        {/* Quick search chips */}
        {!searched && (
          <View style={styles.quickChips}>
            {QUICK_SEARCHES.map(q => (
              <TouchableOpacity key={q} onPress={() => { setQuery(q); search(q); }} style={styles.chip}>
                <Text style={styles.chipText}>{q}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {loading ? <LoadingSpinner /> : (
        <FlatList
          data={results}
          keyExtractor={r => r.id}
          contentContainerStyle={{ padding: SPACING.lg, paddingBottom: 80 }}
          renderItem={({ item }) => (
            <RestaurantCard restaurant={item} onPress={() => router.push(`/restaurant/${item.id}`)} />
          )}
          ListEmptyComponent={searched ? (
            <View style={{ alignItems: 'center', padding: 40 }}>
              <Ionicons name="search-outline" size={48} color={COLORS.border} />
              <Text style={{ fontSize: 16, color: COLORS.textSecondary, marginTop: 12 }}>Keine Ergebnisse für "{query}"</Text>
            </View>
          ) : null}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.surface, padding: SPACING.lg, paddingTop: 52, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  title: { fontSize: 24, color: COLORS.text, marginBottom: 12, ...FONTS.bold },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.xl, paddingHorizontal: 14, height: 46, gap: 8 },
  input: { flex: 1, fontSize: 15, color: COLORS.text },
  quickChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  chip: { backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.full, paddingHorizontal: 14, paddingVertical: 7 },
  chipText: { fontSize: 13, color: COLORS.text, ...FONTS.medium },
});
