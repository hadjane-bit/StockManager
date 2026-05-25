import React, { useState, useCallback, useLayoutEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getLocationsWithCount, deleteLocation } from '../database/db';

export default function LocationsScreen({ navigation }) {
  const [locations, setLocations] = useState([]);

  const load = useCallback(async () => {
    const data = await getLocationsWithCount();
    setLocations(data);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleDelete = (loc) => {
    Alert.alert(
      'Supprimer l\'emplacement',
      `Supprimer "${loc.name}" ?\n\nLes ${loc.item_count} objet(s) de cet emplacement n'auront plus d'emplacement.`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            await deleteLocation(loc.id);
            load();
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={locations}
        keyExtractor={(loc) => String(loc.id)}
        contentContainerStyle={locations.length === 0 ? styles.emptyFlex : { paddingBottom: 100 }}
        renderItem={({ item: loc }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.push('AddEditLocation', { mode: 'edit', location: loc })}
            onLongPress={() => handleDelete(loc)}
            delayLongPress={600}
            activeOpacity={0.75}
          >
            <View style={styles.cardIcon}>
              <Text style={{ fontSize: 28 }}>📍</Text>
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.cardName}>{loc.name}</Text>
              {loc.description ? (
                <Text style={styles.cardDesc} numberOfLines={1}>{loc.description}</Text>
              ) : null}
              <Text style={styles.cardCount}>
                {loc.item_count} objet{loc.item_count !== 1 ? 's' : ''}
              </Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📍</Text>
            <Text style={styles.emptyTitle}>Aucun emplacement</Text>
            <Text style={styles.emptySubtitle}>Appuie sur + pour créer un emplacement{'\n'}(atelier, bureau, entrepôt...)</Text>
          </View>
        }
      />

      <View style={styles.hint}>
        <Text style={styles.hintText}>Maintiens appuyé pour supprimer</Text>
      </View>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.push('AddEditLocation', { mode: 'add' })}
        activeOpacity={0.85}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  emptyFlex: { flex: 1 },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 32,
  },
  emptyIcon: { fontSize: 72, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: '#333', marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: '#999', textAlign: 'center', lineHeight: 22 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginTop: 10,
    borderRadius: 12,
    padding: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  cardIcon: { marginRight: 14 },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 16, fontWeight: '700', color: '#1A1A2E', marginBottom: 3 },
  cardDesc: { fontSize: 13, color: '#888', marginBottom: 3 },
  cardCount: { fontSize: 13, color: '#1565C0', fontWeight: '600' },
  arrow: { fontSize: 26, color: '#D0D0D0', marginLeft: 8 },
  hint: { alignItems: 'center', paddingVertical: 8 },
  hintText: { fontSize: 12, color: '#C0C0C0' },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 28,
    backgroundColor: '#1565C0',
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#1565C0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  fabText: { color: '#fff', fontSize: 34, fontWeight: '300', lineHeight: 38 },
});
