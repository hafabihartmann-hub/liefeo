import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, TextInput, TouchableOpacity,
  RefreshControl, StyleSheet, FlatList, Alert, StatusBar
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { restaurantApi } from '../services/api';
import { useAuth, useCart } from '../context/AppContext';
import { RestaurantCard, LoadingSpinner, EmptyState, Badge } from '../components/UI';
import { COLORS, SPACING, RADIUS, FONTS, SHADOW } from '../utils/theme';

const SORT_OPTIONS = [
  { key: 'default', label: 'Empfohlen' },
  { key: 'rating', label: 'Bewertung' },
  { key: 'delivery_time', label: 'Schnellste' },
  { key: 'min_order', label: 'Mindestbestellung' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { cart, totalItems } = useCart();
  const [restaurants, setRestaurants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Alle');
  const [selectedSort, setSelectedSort] = useState('default');
  const [searchText, setSearchText] = useState('');
  const [openOnly, setOpenOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async (search = searchText) => {
    try {
      const [restsRes, catsRes] = await Promise.all([
        restaurantApi.list({ category: selectedCategory, search, sort: selectedSort, open_only: openOnly ? '1' : undefined }),
        restaurantApi.categories(),
      ]);
      setRestaurants(restsRes.data);
      setCategories(catsRes.data);
    } catch (e) {
      Alert.alert('Fehler', e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCategory, selectedSort, openOnly]);

  useEffect(() => { loadData(); }, [selectedCategory, selectedSort, openOnly]);

  const onSearch = (text) => {
    setSearchText(text);
    if (text.length === 0 || text.length > 2) loadData(text);
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 11) return 'Guten Morgen';
    if (h < 17) return 'Guten Appetit';
    return 'Guten Abend';
  };

  if (loading) return <LoadingSpinner text="Restaurants werden geladen..." />;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <LinearGradient colors={[COLORS.primary, COLORS.primaryLight]} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>{greeting()}{user ? `, ${user.name?.split(' ')[0]}` : ''}! 👋</Text>
            <TouchableOpacity style={styles.locationRow} onPress={() => router.push('/address')}>
              <Ionicons name="location" size={14} color="rgba(255,255,255,0.9)" />
              <Text style={styles.locationText}>{user?.addresses?.[0] ? `${user.addresses[0].street}, ${user.addresses[0].city}` : 'Adresse hinzufügen'}</Text>
              <Ionicons name="chevron-down" size={14} color="rgba(255,255,255,0.8)" />
            </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={() => router.push('/loyalty')} style={styles.pointsBadge}>
            <Ionicons name="star" size={14} color={COLORS.accent} />
            <Text style={styles.pointsText}>{user?.loyalty_points || 0} Punkte</Text>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={18} color={COLORS.textSecondary} style={{ marginLeft: 12 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Pizza, Sushi, Burger..."
            placeholderTextColor={COLORS.textMuted}
            value={searchText}
            onChangeText={onSearch}
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => { setSearchText(''); loadData(''); }} style={{ marginRight: 12 }}>
              <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} tintColor={COLORS.primary} />}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Filter row */}
        <View style={styles.filterRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: SPACING.lg, gap: 8 }}>
            {SORT_OPTIONS.map(opt => (
              <TouchableOpacity key={opt.key} onPress={() => setSelectedSort(opt.key)} style={[styles.filterChip, selectedSort === opt.key && styles.filterChipActive]}>
                <Text style={[styles.filterChipText, selectedSort === opt.key && { color: '#fff' }]}>{opt.label}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity onPress={() => setOpenOnly(!openOnly)} style={[styles.filterChip, openOnly && styles.filterChipActive]}>
              <Ionicons name="flash" size={12} color={openOnly ? '#fff' : COLORS.textSecondary} />
              <Text style={[styles.filterChipText, openOnly && { color: '#fff' }]}>Nur geöffnet</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Categories */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesRow}>
          {categories.map(cat => (
            <TouchableOpacity key={cat} onPress={() => setSelectedCategory(cat)} style={[styles.catChip, selectedCategory === cat && styles.catChipActive]}>
              <Text style={[styles.catChipText, selectedCategory === cat && { color: '#fff' }]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.content}>
          {/* USP Banner */}
          {!user && (
            <TouchableOpacity onPress={() => router.push('/auth/login')} style={styles.uspBanner}>
              <LinearGradient colors={[COLORS.primary, COLORS.primaryLight]} style={styles.uspGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                <Ionicons name="gift-outline" size={24} color="#fff" />
                <View style={{ flex: 1 }}>
                  <Text style={[{ fontSize: 15, color: '#fff' }, FONTS.bold]}>0% Servicegebühr für dich!</Text>
                  <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.85)' }}>Registriere dich und spare sofort</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          )}

          {/* Group Order Banner */}
          <TouchableOpacity onPress={() => router.push('/group-order')} style={[styles.groupBanner, SHADOW.sm]}>
            <Ionicons name="people-outline" size={22} color={COLORS.info} />
            <View style={{ flex: 1 }}>
              <Text style={[{ fontSize: 14, color: COLORS.text }, FONTS.semibold]}>Sammelbestellung</Text>
              <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>Mit Freunden oder dem Büro gemeinsam bestellen</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
          </TouchableOpacity>

          {/* Restaurant list */}
          {restaurants.length === 0 ? (
            <EmptyState icon="search-outline" title="Keine Restaurants gefunden" subtitle="Probiere andere Suchbegriffe oder Filter" />
          ) : (
            <>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>{selectedCategory === 'Alle' ? 'Alle Restaurants' : selectedCategory}</Text>
                <Text style={styles.sectionCount}>{restaurants.length} gefunden</Text>
              </View>
              {restaurants.map(r => (
                <RestaurantCard
                  key={r.id}
                  restaurant={r}
                  onPress={() => router.push(`/restaurant/${r.id}`)}
                />
              ))}
            </>
          )}
        </View>
      </ScrollView>

      {/* Floating cart button */}
      {totalItems > 0 && (
        <TouchableOpacity style={[styles.cartButton, SHADOW.lg]} onPress={() => router.push('/cart')}>
          <View style={styles.cartBadge}>
            <Text style={[{ color: '#fff', fontSize: 12 }, FONTS.bold]}>{totalItems}</Text>
          </View>
          <Text style={[{ color: '#fff', fontSize: 16, flex: 1, textAlign: 'center' }, FONTS.semibold]}>
            Warenkorb ansehen
          </Text>
          <Text style={[{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }, FONTS.bold]}>
            {cart.items.reduce((s, i) => s + i.price * i.quantity, 0).toFixed(2)} €
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 48, paddingHorizontal: SPACING.lg, paddingBottom: SPACING.lg },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  greeting: { fontSize: 20, color: '#fff', ...FONTS.bold },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  locationText: { fontSize: 12, color: 'rgba(255,255,255,0.9)', maxWidth: 200 },
  pointsBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 5 },
  pointsText: { fontSize: 12, color: '#fff', ...FONTS.semibold },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: RADIUS.xl, height: 46, gap: 8 },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.text, paddingRight: 8 },
  filterRow: { paddingVertical: SPACING.md },
  filterChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.surface, borderRadius: RADIUS.full, paddingHorizontal: 14, paddingVertical: 7, borderWidth: 1, borderColor: COLORS.border },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterChipText: { fontSize: 12, color: COLORS.textSecondary, ...FONTS.medium },
  categoriesRow: { paddingHorizontal: SPACING.lg, gap: 8, paddingBottom: SPACING.md },
  catChip: { backgroundColor: COLORS.surface, borderRadius: RADIUS.full, paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1, borderColor: COLORS.border },
  catChipActive: { backgroundColor: COLORS.secondary, borderColor: COLORS.secondary },
  catChipText: { fontSize: 13, color: COLORS.text, ...FONTS.medium },
  content: { paddingHorizontal: SPACING.lg },
  uspBanner: { marginBottom: 14, borderRadius: RADIUS.lg, overflow: 'hidden' },
  uspGradient: { flexDirection: 'row', alignItems: 'center', padding: SPACING.lg, gap: 12 },
  groupBanner: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.lg, marginBottom: 14 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 18, color: COLORS.text, ...FONTS.bold },
  sectionCount: { fontSize: 13, color: COLORS.textSecondary },
  cartButton: { position: 'absolute', bottom: 90, left: 16, right: 16, backgroundColor: COLORS.primary, borderRadius: RADIUS.xl, flexDirection: 'row', alignItems: 'center', padding: 14, gap: 8 },
  cartBadge: { width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' },
});
