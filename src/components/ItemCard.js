import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';

export default function ItemCard({ item, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.imageContainer}>
        {item.photo_uri ? (
          <Image source={{ uri: item.photo_uri }} style={styles.image} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderIcon}>📦</Text>
          </View>
        )}
      </View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        {item.code ? <Text style={styles.code}>#{item.code}</Text> : null}
        {item.location_name ? (
          <Text style={styles.location}>📍 {item.location_name}</Text>
        ) : (
          <Text style={styles.noLocation}>📍 Sans emplacement</Text>
        )}
      </View>
      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginTop: 10,
    borderRadius: 12,
    padding: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  imageContainer: { marginRight: 12 },
  image: { width: 64, height: 64, borderRadius: 10 },
  imagePlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholderIcon: { fontSize: 28 },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: '#1A1A2E', marginBottom: 3 },
  code: { fontSize: 13, color: '#1565C0', fontWeight: '600', marginBottom: 3 },
  location: { fontSize: 13, color: '#666' },
  noLocation: { fontSize: 13, color: '#C0C0C0' },
  arrow: { fontSize: 26, color: '#D0D0D0', marginLeft: 8 },
});
