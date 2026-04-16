import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Image,
  StyleSheet, Alert, Animated, SectionList
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { restaurantApi } from '../services/api';
import { useCart, useAuth } from '../context/AppContext';
import { Stars, Badge, MenuItemCard, LoadingSpinner, Button } from '../components/UI';
import { COLORS, SPACING, RADIUS, FONTS, SHADOW } from '../utils/theme';

export default function RestaurantScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const { cart, addItem, removeItem, totalItems, subtotal } = useCart();
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('menu');
  const [isFavorite, setIsFavorite] = useState(false);
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadRestaurant();
  }, [id]);

  const loadRestaurant = async () => {
    try {
      const res = await restaurantApi.get(id);
      setRestaurant(res.data);
      setIsFavorite(res.data.is_favorite);
    } catch (e) {
      Alert.alert('Fehler', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = (item, delta) => {
    if (delta === 1) {
      const result = addItem(restaurant, item);
      if (result === 'replaced') {
        Alert.alert('Neuer Warenkorb', 'Dein bisheriger Warenkorb wurde geleert. Der neue Artikel wurde hinzugefügt.');
      }
    }
  };

  const toggleFavorite = async () => {
    if (!user) { router.push('/auth/login'); return; }
    try {
      const res = await restaurantApi.toggleFavorite(id);
      setIsFavorite(res.data.is_favorite);
    } catch (e) {
      Alert.alert('Fehler', e.message);
    }
  };

  const getItemQuantity = (itemId) => {
    const found = cart.items.find(i => i.id === itemId);
    return found?.quantity || 0;
  };

  if (loading) return <LoadingSpinner text="Menü wird geladen..." />;
  if (!restaurant) return null;

  const headerOpacity = scrollY.interpolate({ inputRange: [0, 200], outputRange: [0, 1], extrapolate: 'clamp' });

  return (
    <View style={styles.container}>
      {/* Sticky Header (appears on scroll) */}
      <Animated.View style={[styles.stickyHeader, { opacity: headerOpacity }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={[styles.stickyTitle, FONTS.bold]} numberOfLines={1}>{restaurant.name}</Text>
        <TouchableOpacity onPress={toggleFavorite} style={styles.favBtn}>
          <Ionicons name={isFavorite ? 'heart' : 'heart-outline'} size={22} color={isFavorite ? COLORS.error : COLORS.text} />
        </TouchableOpacity>
      </Animated.View>

      <Animated.ScrollView
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* Hero Image */}
        <View style={styles.heroContainer}>
          <Image source={{ uri: restaurant.cover_url || restaurant.image_url }} style={styles.heroImage} />
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={styles.heroGradient} />
          <View style={styles.heroActions}>
            <TouchableOpacity onPress={() => router.back()} style={styles.heroBtn}>
              <Ionicons name="chevron-back" size={22} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={toggleFavorite} style={styles.heroBtn}>
              <Ionicons name={isFavorite ? 'heart' : 'heart-outline'} size={22} color={isFavorite ? '#ff6b6b' : '#fff'} />
            </TouchableOpacity>
          </View>
          {!restaurant.is_open && (
            <View style={styles.closedBanner}>
              <Text style={[{ color: '#fff', fontSize: 15 }, FONTS.bold]}>Derzeit geschlossen</Text>
            </View>
          )}
        </View>

        {/* Info section */}
        <View style={styles.infoSection}>
          <View style={styles.infoHeader}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.restName]}>{restaurant.name}</Text>
              <Text style={styles.restCuisine}>{restaurant.cuisine_tags?.join(' · ')}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Stars rating={restaurant.rating} size={16} />
              <Text style={{ fontSize: 11, color: COLORS.textSecondary, marginTop: 2 }}>{restaurant.rating_count} Bewertungen</Text>
            </View>
          </View>

          {/* Stats row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="time-outline" size={18} color={COLORS.primary} />
              <Text style={styles.statValue}>{restaurant.delivery_time_min}–{restaurant.delivery_time_max} Min</Text>
              <Text style={styles.statLabel}>Lieferzeit</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="bicycle-outline" size={18} color={restaurant.delivery_fee === 0 ? COLORS.success : COLORS.text} />
              <Text style={[styles.statValue, restaurant.delivery_fee === 0 && { color: COLORS.success }]}>
                {restaurant.delivery_fee === 0 ? 'Gratis' : `${restaurant.delivery_fee.toFixed(2)} €`}
              </Text>
              <Text style={styles.statLabel}>Lieferung</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="receipt-outline" size={18} color={COLORS.text} />
              <Text style={styles.statValue}>ab {restaurant.min_order?.toFixed(2)} €</Text>
              <Text style={styles.statLabel}>Mindestbestellung</Text>
            </View>
          </View>

          {/* Badges */}
          <View style={styles.badgesRow}>
            {restaurant.is_eco_certified && (
              <View style={styles.ecoBadge}>
                <Ionicons name="leaf" size={12} color={COLORS.success} />
                <Text style={[{ fontSize: 11, color: COLORS.success }, FONTS.semibold]}>Ökozertifiziert</Text>
              </View>
            )}
            {restaurant.has_dine_in && (
              <View style={styles.ecoBadge}>
                <Ionicons name="restaurant-outline" size={12} color={COLORS.info} />
                <Text style={[{ fontSize: 11, color: COLORS.info }, FONTS.semibold]}>Tisch reservierbar</Text>
              </View>
            )}
            <View style={styles.ecoBadge}>
              <Ionicons name="shield-checkmark-outline" size={12} color={COLORS.primary} />
              <Text style={[{ fontSize: 11, color: COLORS.primary }, FONTS.semibold]}>0% Servicegebühr</Text>
            </View>
          </View>

          {/* Tabs */}
          <View style={styles.tabBar}>
            {['menu', 'info', 'reviews'].map(tab => (
              <TouchableOpacity key={tab} onPress={() => setActiveTab(tab)} style={[styles.tab, activeTab === tab && styles.tabActive]}>
                <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                  {tab === 'menu' ? 'Menü' : tab === 'info' ? 'Info' : 'Bewertungen'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Tab: Menu */}
          {activeTab === 'menu' && restaurant.menu?.map(category => (
            <View key={category.id} style={{ marginTop: SPACING.xl }}>
              <Text style={styles.menuCategory}>{category.name}</Text>
              {category.items.map(item => (
                <MenuItemCard
                  key={item.id}
                  item={item}
                  quantity={getItemQuantity(item.id)}
                  onAdd={(item, delta) => {
                    if (delta === 1) addItem(restaurant, item);
                    else removeItem(item.id);
                  }}
                />
              ))}
            </View>
          ))}

          {/* Tab: Info */}
          {activeTab === 'info' && (
            <View style={{ marginTop: SPACING.xl, gap: 14 }}>
              <View style={styles.infoCard}>
                <Ionicons name="information-circle-outline" size={20} color={COLORS.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoCardTitle}>Über uns</Text>
                  <Text style={styles.infoCardText}>{restaurant.description}</Text>
                </View>
              </View>
              <View style={styles.infoCard}>
                <Ionicons name="location-outline" size={20} color={COLORS.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoCardTitle}>Adresse</Text>
                  <Text style={styles.infoCardText}>{restaurant.address}, {restaurant.zip} {restaurant.city}</Text>
                </View>
              </View>
              {restaurant.phone && (
                <View style={styles.infoCard}>
                  <Ionicons name="call-outline" size={20} color={COLORS.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.infoCardTitle}>Telefon</Text>
                    <Text style={styles.infoCardText}>{restaurant.phone}</Text>
                  </View>
                </View>
              )}
              <View style={styles.infoCard}>
                <Ionicons name="time-outline" size={20} color={COLORS.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoCardTitle}>Öffnungszeiten</Text>
                  {restaurant.opening_hours?.map(h => (
                    <View key={h.id} style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 }}>
                      <Text style={styles.infoCardText}>{['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][h.day_of_week]}</Text>
                      <Text style={styles.infoCardText}>{h.open_time} – {h.close_time}</Text>
                    </View>
                  ))}
                </View>
              </View>
              {restaurant.has_dine_in && (
                <Button title="Tisch reservieren" icon="calendar-outline" onPress={() => router.push(`/reserve/${restaurant.id}`)} />
              )}
            </View>
          )}

          {/* Tab: Reviews */}
          {activeTab === 'reviews' && (
            <View style={{ marginTop: SPACING.xl, gap: 12 }}>
              {restaurant.reviews?.length === 0 ? (
                <Text style={{ textAlign: 'center', color: COLORS.textSecondary, marginTop: 32 }}>Noch keine Bewertungen</Text>
              ) : restaurant.reviews?.map(r => (
                <View key={r.id} style={[styles.reviewCard, SHADOW.sm]}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                    <Text style={[{ fontSize: 14, color: COLORS.text }, FONTS.semibold]}>{r.user_name}</Text>
                    <Stars rating={r.rating} size={13} />
                  </View>
                  <Text style={{ fontSize: 13, color: COLORS.textSecondary, lineHeight: 19 }}>{r.comment}</Text>
                  {r.restaurant_reply && (
                    <View style={styles.replyBox}>
                      <Text style={[{ fontSize: 12, color: COLORS.primary }, FONTS.semibold]}>Antwort des Restaurants:</Text>
                      <Text style={{ fontSize: 12, color: COLORS.text, marginTop: 3 }}>{r.restaurant_reply}</Text>
                    </View>
                  )}
                  <Text style={{ fontSize: 11, color: COLORS.textMuted, marginTop: 6 }}>
                    {new Date(r.created_at).toLocaleDateString('de-DE')}
                    {r.is_verified ? ' · ✓ Verifiziert' : ''}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </Animated.ScrollView>

      {/* Bottom cart bar */}
      {totalItems > 0 && cart.restaurant?.id === restaurant.id && (
        <View style={[styles.cartBar, SHADOW.lg]}>
          <View style={{ flex: 1 }}>
            <Text style={[{ fontSize: 13, color: COLORS.textSecondary }]}>{totalItems} Artikel</Text>
            <Text style={[{ fontSize: 17, color: COLORS.text }, FONTS.bold]}>{subtotal.toFixed(2)} €</Text>
          </View>
          <Button title="Zum Warenkorb" onPress={() => router.push('/cart')} style={{ flex: 2 }} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  stickyHeader: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 100, backgroundColor: COLORS.surface, flexDirection: 'row', alignItems: 'center', paddingTop: 44, paddingHorizontal: SPACING.lg, paddingBottom: 12, gap: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  stickyTitle: { flex: 1, fontSize: 17, color: COLORS.text },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  favBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  heroContainer: { height: 240, position: 'relative' },
  heroImage: { width: '100%', height: '100%' },
  heroGradient: { ...StyleSheet.absoluteFillObject },
  heroActions: { position: 'absolute', top: 44, left: SPACING.lg, right: SPACING.lg, flexDirection: 'row', justifyContent: 'space-between' },
  heroBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' },
  closedBanner: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.7)', padding: 10, alignItems: 'center' },
  infoSection: { padding: SPACING.lg },
  infoHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md, marginBottom: SPACING.lg },
  restName: { fontSize: 22, color: COLORS.text, ...FONTS.bold },
  restCuisine: { fontSize: 14, color: COLORS.textSecondary, marginTop: 3 },
  statsRow: { flexDirection: 'row', backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.md, ...SHADOW.sm },
  statItem: { flex: 1, alignItems: 'center', gap: 3 },
  statDivider: { width: 1, backgroundColor: COLORS.border },
  statValue: { fontSize: 13, color: COLORS.text, textAlign: 'center', ...FONTS.semibold },
  statLabel: { fontSize: 10, color: COLORS.textMuted, textAlign: 'center' },
  badgesRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: SPACING.lg },
  ecoBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  tabBar: { flexDirection: 'row', borderBottomWidth: 2, borderBottomColor: COLORS.border, marginHorizontal: -SPACING.lg, paddingHorizontal: SPACING.lg },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: COLORS.primary, marginBottom: -2 },
  tabText: { fontSize: 14, color: COLORS.textSecondary, ...FONTS.medium },
  tabTextActive: { color: COLORS.primary, ...FONTS.semibold },
  menuCategory: { fontSize: 18, color: COLORS.text, marginBottom: 10, ...FONTS.bold },
  infoCard: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.lg, ...SHADOW.sm },
  infoCardTitle: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 4, ...FONTS.medium },
  infoCardText: { fontSize: 14, color: COLORS.text, lineHeight: 20 },
  reviewCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.lg },
  replyBox: { backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.sm, padding: SPACING.md, marginTop: 8, borderLeftWidth: 2, borderLeftColor: COLORS.primary },
  cartBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: COLORS.surface, flexDirection: 'row', alignItems: 'center', padding: SPACING.lg, paddingBottom: 30, gap: 16, borderTopWidth: 1, borderTopColor: COLORS.border },
});
