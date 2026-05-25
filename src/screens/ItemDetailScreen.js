import React, { useState, useCallback, useLayoutEffect } from 'react';
import {
  View, Text, Image, ScrollView, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getItemById, deleteItem } from '../database/db';

export default function ItemDetailScreen({ route, navigation }) {
  const { itemId } = route.params;
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadItem = useCallback(async () => {
    try {
      const data = await getItemById(itemId);
      setItem(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [itemId]);

  useFocusEffect(useCallback(() => { loadItem(); }, [loadItem]));

  useLayoutEffect(() => {
    if (!item) return;
    navigation.setOptions({
      title: item.name,
      headerRight: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate('AddEditItem', { mode: 'edit', item })}
          style={{ marginRight: 12 }}
        >
          <Text style={{ color: '#fff', fontSize: 15 }}>✏️ Modifier</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, item]);

  const handleDelete = () => {
    Alert.alert(
      'Supprimer l\'objet',
      `Supprimer "${item?.name}" définitivement ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            await deleteItem(itemId);
            navigation.goBack();
          },
        },
      ]
    );
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#1565C0" style={{ marginTop: 60 }} />;
  }

  if (!item) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Objet introuvable</Text>
      </View>
    );
  }

  const createdDate = item.created_at
    ? new Date(item.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })
    : '—';

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {item.photo_uri ? (
        <Image source={{ uri: item.photo_uri }} style={styles.photo} resizeMode="cover" />
      ) : (
        <View style={styles.photoPlaceholder}>
          <Text style={{ fontSize: 80 }}>📦</Text>
          <Text style={styles.noPhotoText}>Aucune photo</Text>
        </View>
      )}

      <View style={styles.card}>
        <Row label="Nom" value={item.name} />
        {item.code ? <Row label="Code / Référence" value={item.code} highlight /> : null}
        <Row label="Emplacement" value={item.location_name || 'Non défini'} />
        {item.notes ? <Row label="Notes" value={item.notes} multiline /> : null}
        <Row label="Ajouté le" value={createdDate} />
      </View>

      <TouchableOpacity style={styles.editBtn} onPress={() => navigation.navigate('AddEditItem', { mode: 'edit', item })}>
        <Text style={styles.editBtnText}>✏️  Modifier cet objet</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
        <Text style={styles.deleteBtnText}>🗑️  Supprimer cet objet</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Row({ label, value, highlight, multiline }) {
  return (
    <View style={[styles.row, multiline && { flexDirection: 'column' }]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, highlight && styles.rowValueHighlight, multiline && { textAlign: 'left', marginTop: 4 }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  errorContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { fontSize: 16, color: '#888' },
  photo: { width: '100%', height: 280 },
  photoPlaceholder: {
    width: '100%',
    height: 200,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noPhotoText: { color: '#AAA', marginTop: 8, fontSize: 14 },
  card: {
    backgroundColor: '#fff',
    margin: 12,
    borderRadius: 14,
    paddingHorizontal: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
  },
  rowLabel: { fontSize: 14, color: '#999', fontWeight: '500', flex: 1 },
  rowValue: { fontSize: 15, color: '#1A1A2E', fontWeight: '600', flex: 1.5, textAlign: 'right' },
  rowValueHighlight: { color: '#1565C0', fontSize: 16 },
  editBtn: {
    margin: 12,
    marginBottom: 6,
    padding: 16,
    backgroundColor: '#EEF2FF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BBCFF5',
    alignItems: 'center',
  },
  editBtnText: { color: '#1565C0', fontWeight: '600', fontSize: 15 },
  deleteBtn: {
    margin: 12,
    marginTop: 6,
    padding: 16,
    backgroundColor: '#FFF5F5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFCDD2',
    alignItems: 'center',
  },
  deleteBtnText: { color: '#C62828', fontWeight: '600', fontSize: 15 },
});
