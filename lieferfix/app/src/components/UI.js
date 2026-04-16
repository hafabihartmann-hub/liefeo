import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOW, FONTS } from '../utils/theme';

// Button
export function Button({ title, onPress, variant = 'primary', size = 'md', loading, disabled, icon, style }) {
  const variants = {
    primary: { bg: COLORS.primary, text: '#fff' },
    secondary: { bg: COLORS.surfaceAlt, text: COLORS.text },
    outline: { bg: 'transparent', text: COLORS.primary, border: COLORS.primary },
    ghost: { bg: 'transparent', text: COLORS.textSecondary },
    danger: { bg: COLORS.error, text: '#fff' },
  };
  const sizes = { sm: { h: 36, px: 14, fs: 13 }, md: { h: 48, px: 20, fs: 15 }, lg: { h: 56, px: 24, fs: 17 } };
  const v = variants[variant]; const s = sizes[size];
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[{ height: s.h, paddingHorizontal: s.px, backgroundColor: v.bg, borderRadius: RADIUS.full, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, opacity: disabled ? 0.5 : 1, borderWidth: v.border ? 1.5 : 0, borderColor: v.border }, SHADOW.sm, style]}
    >
      {loading ? <ActivityIndicator color={v.text} size="small" /> : (
        <>
          {icon && <Ionicons name={icon} size={s.fs + 2} color={v.text} />}
          <Text style={[{ fontSize: s.fs, color: v.text }, FONTS.semibold]}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

// Card
export function Card({ children, style, onPress, padding = true }) {
  const Wrapper = onPress ? TouchableOpacity : View;
  return (
    <Wrapper onPress={onPress} style={[{ backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: padding ? SPACING.lg : 0, overflow: 'hidden' }, SHADOW.sm, style]}>
      {children}
    </Wrapper>
  );
}

// Badge
export function Badge({ label, color = COLORS.primary, textColor = '#fff', size = 'sm' }) {
  return (
    <View style={{ backgroundColor: color, borderRadius: RADIUS.full, paddingHorizontal: size === 'sm' ? 8 : 12, paddingVertical: size === 'sm' ? 2 : 4 }}>
      <Text style={[{ fontSize: size === 'sm' ? 10 : 12, color: textColor }, FONTS.semibold]}>{label}</Text>
    </View>
  );
}

// Rating Stars
export function Stars({ rating, size = 14, showNumber = true }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
      <Ionicons name="star" size={size} color="#FFD700" />
      {showNumber && <Text style={[{ fontSize: size, color: COLORS.text }, FONTS.semibold]}>{rating?.toFixed(1)}</Text>}
    </View>
  );
}

// Restaurant Card
export function RestaurantCard({ restaurant, onPress, horizontal = false }) {
  if (horizontal) {
    return (
      <TouchableOpacity onPress={onPress} style={[styles.hCard, SHADOW.sm]}>
        <Image source={{ uri: restaurant.image_url }} style={styles.hCardImage} />
        {!restaurant.is_open && (
          <View style={styles.closedOverlay}><Text style={styles.closedText}>Geschlossen</Text></View>
        )}
        <View style={styles.hCardContent}>
          <Text style={[styles.cardName]} numberOfLines={1}>{restaurant.name}</Text>
          <Text style={[styles.cardCuisine]} numberOfLines={1}>{restaurant.cuisine_tags?.join(' · ')}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
            <Stars rating={restaurant.rating} size={12} />
            <Text style={styles.cardMeta}>({restaurant.rating_count})</Text>
            <Text style={styles.cardDot}>·</Text>
            <Ionicons name="time-outline" size={12} color={COLORS.textSecondary} />
            <Text style={styles.cardMeta}>{restaurant.delivery_time_min}–{restaurant.delivery_time_max} Min</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
            {restaurant.delivery_fee === 0 && <Badge label="Gratis Lieferung" color="#E8F5E9" textColor={COLORS.success} />}
            {restaurant.is_eco_certified && <Badge label="🌱 Öko" color="#E8F5E9" textColor={COLORS.success} />}
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity onPress={onPress} style={[styles.vCard, SHADOW.md]}>
      <Image source={{ uri: restaurant.cover_url || restaurant.image_url }} style={styles.vCardImage} />
      {!restaurant.is_open && (
        <View style={styles.closedOverlay}><Text style={styles.closedText}>Geschlossen</Text></View>
      )}
      <View style={{ padding: SPACING.md }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Text style={[styles.vCardName]} numberOfLines={1}>{restaurant.name}</Text>
          <Stars rating={restaurant.rating} />
        </View>
        <Text style={styles.cardCuisine} numberOfLines={1}>{restaurant.cuisine_tags?.join(' · ')}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
          <View style={styles.metaChip}>
            <Ionicons name="time-outline" size={12} color={COLORS.textSecondary} />
            <Text style={styles.cardMeta}>{restaurant.delivery_time_min}–{restaurant.delivery_time_max} Min</Text>
          </View>
          <View style={styles.metaChip}>
            <Ionicons name="receipt-outline" size={12} color={COLORS.textSecondary} />
            <Text style={styles.cardMeta}>ab {restaurant.min_order?.toFixed(2)} €</Text>
          </View>
          {restaurant.delivery_fee === 0 && (
            <View style={styles.metaChip}>
              <Ionicons name="bicycle-outline" size={12} color={COLORS.success} />
              <Text style={[styles.cardMeta, { color: COLORS.success }]}>Gratis</Text>
            </View>
          )}
          {restaurant.is_eco_certified && <Badge label="🌱 Öko" color="#E8F5E9" textColor={COLORS.success} />}
        </View>
      </View>
    </TouchableOpacity>
  );
}

// MenuItem Card
export function MenuItemCard({ item, onAdd, quantity = 0 }) {
  return (
    <View style={[styles.menuItem, SHADOW.sm]}>
      <View style={{ flex: 1, paddingRight: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
          {item.is_popular && <Badge label="🔥 Beliebt" color="#FFF3E0" textColor="#E65100" />}
          {item.is_vegan && <Badge label="🌱 Vegan" color="#E8F5E9" textColor={COLORS.success} />}
          {item.is_vegetarian && !item.is_vegan && <Badge label="🥗 Veggi" color="#E8F5E9" textColor={COLORS.success} />}
        </View>
        <Text style={[{ fontSize: 15, color: COLORS.text, marginBottom: 2 }, FONTS.semibold]}>{item.name}</Text>
        {item.description && <Text style={{ fontSize: 12, color: COLORS.textSecondary, lineHeight: 17 }} numberOfLines={2}>{item.description}</Text>}
        {item.allergens?.length > 0 && (
          <Text style={{ fontSize: 11, color: COLORS.textMuted, marginTop: 4 }}>Enthält: {item.allergens.join(', ')}</Text>
        )}
        <Text style={[{ fontSize: 16, color: COLORS.primary, marginTop: 6 }, FONTS.bold]}>{item.price?.toFixed(2)} €</Text>
      </View>
      <View style={{ alignItems: 'center', gap: 6 }}>
        {item.image_url && <Image source={{ uri: item.image_url }} style={{ width: 72, height: 72, borderRadius: RADIUS.md }} />}
        {quantity > 0 ? (
          <View style={styles.qtyControl}>
            <TouchableOpacity onPress={() => onAdd(item, -1)} style={styles.qtyBtn}>
              <Ionicons name="remove" size={14} color={COLORS.primary} />
            </TouchableOpacity>
            <Text style={[{ fontSize: 14, color: COLORS.text, minWidth: 18, textAlign: 'center' }, FONTS.bold]}>{quantity}</Text>
            <TouchableOpacity onPress={() => onAdd(item, 1)} style={styles.qtyBtn}>
              <Ionicons name="add" size={14} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity onPress={() => onAdd(item, 1)} style={styles.addBtn}>
            <Ionicons name="add" size={18} color="#fff" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

// Empty state
export function EmptyState({ icon, title, subtitle, action }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, gap: 12 }}>
      <Ionicons name={icon} size={64} color={COLORS.border} />
      <Text style={[{ fontSize: 18, color: COLORS.text, textAlign: 'center' }, FONTS.semibold]}>{title}</Text>
      {subtitle && <Text style={{ fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 }}>{subtitle}</Text>}
      {action && <Button title={action.title} onPress={action.onPress} style={{ marginTop: 8 }} />}
    </View>
  );
}

// Loading
export function LoadingSpinner({ text }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
      <ActivityIndicator size="large" color={COLORS.primary} />
      {text && <Text style={{ fontSize: 14, color: COLORS.textSecondary }}>{text}</Text>}
    </View>
  );
}

// Order status badge
export function OrderStatusBadge({ status }) {
  const configs = {
    pending: { label: 'Ausstehend', color: COLORS.warning, icon: 'time-outline' },
    confirmed: { label: 'Bestätigt', color: COLORS.info, icon: 'checkmark-circle-outline' },
    preparing: { label: 'In Zubereitung', color: COLORS.warning, icon: 'restaurant-outline' },
    ready: { label: 'Fertig', color: COLORS.success, icon: 'bag-check-outline' },
    picked_up: { label: 'Abgeholt', color: COLORS.success, icon: 'bicycle-outline' },
    on_the_way: { label: 'Unterwegs', color: COLORS.primary, icon: 'navigate-outline' },
    delivered: { label: 'Geliefert', color: COLORS.success, icon: 'checkmark-done-circle-outline' },
    cancelled: { label: 'Storniert', color: COLORS.error, icon: 'close-circle-outline' },
  };
  const c = configs[status] || configs.pending;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: c.color + '20', paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full }}>
      <Ionicons name={c.icon} size={12} color={c.color} />
      <Text style={[{ fontSize: 11, color: c.color }, FONTS.semibold]}>{c.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hCard: { flexDirection: 'row', backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, overflow: 'hidden', marginBottom: 10 },
  hCardImage: { width: 90, height: 90 },
  hCardContent: { flex: 1, padding: SPACING.md, justifyContent: 'center' },
  vCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, overflow: 'hidden', marginBottom: 14 },
  vCardImage: { width: '100%', height: 160 },
  vCardName: { fontSize: 17, color: COLORS.text, flex: 1, ...FONTS.bold },
  cardName: { fontSize: 15, color: COLORS.text, ...FONTS.bold },
  cardCuisine: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  cardMeta: { fontSize: 11, color: COLORS.textSecondary },
  cardDot: { fontSize: 11, color: COLORS.textMuted },
  metaChip: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  closedOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' },
  closedText: { color: '#fff', fontSize: 13, ...FONTS.bold, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: RADIUS.full },
  menuItem: { flexDirection: 'row', backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: 8 },
  qtyControl: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 4 },
  qtyBtn: { width: 24, height: 24, borderRadius: 12, backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center' },
  addBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
});
