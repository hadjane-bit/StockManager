import React, { useState, useLayoutEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { addLocation, updateLocation } from '../database/db';

export default function AddEditLocationScreen({ route, navigation }) {
  const { mode, location } = route.params || {};
  const isEdit = mode === 'edit';

  const [name, setName] = useState(location?.name || '');
  const [description, setDescription] = useState(location?.description || '');
  const [saving, setSaving] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: isEdit ? "Modifier l'emplacement" : 'Ajouter un emplacement',
    });
  }, [navigation, isEdit]);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Champ obligatoire', "Le nom de l'emplacement est requis.");
      return;
    }
    setSaving(true);
    try {
      if (isEdit) {
        await updateLocation(location.id, name.trim(), description.trim());
      } else {
        await addLocation(name.trim(), description.trim());
      }
      navigation.goBack();
    } catch (e) {
      console.error(e);
      Alert.alert('Erreur', 'Impossible de sauvegarder. Réessaie.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <View style={styles.form}>

          <View style={styles.iconContainer}>
            <Text style={styles.icon}>📍</Text>
          </View>

          <Text style={styles.label}>NOM DE L'EMPLACEMENT *</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Ex: Atelier, Bureau, Entrepôt A, Salle 3..."
            autoFocus={!isEdit}
            returnKeyType="next"
          />

          <Text style={styles.label}>DESCRIPTION (optionnel)</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Détails sur l'emplacement, bâtiment, étage..."
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          <TouchableOpacity
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.8}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveBtnText}>
                {isEdit ? '💾  Enregistrer' : '➕  Créer l\'emplacement'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  form: { padding: 20, marginTop: 8 },
  iconContainer: { alignItems: 'center', marginBottom: 24, marginTop: 8 },
  icon: { fontSize: 64 },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#7B8DB0',
    letterSpacing: 0.8,
    marginTop: 18,
    marginBottom: 7,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: '#1A1A2E',
    borderWidth: 1,
    borderColor: '#E4EAF6',
    elevation: 1,
  },
  textarea: { height: 100, paddingTop: 12 },
  saveBtn: {
    backgroundColor: '#1565C0',
    borderRadius: 12,
    paddingVertical: 17,
    alignItems: 'center',
    marginTop: 32,
    elevation: 4,
    shadowColor: '#1565C0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
