import React, { useState, useCallback, useLayoutEffect } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity,
  Image, StyleSheet, Alert, Modal, FlatList, ActivityIndicator,
  TouchableWithoutFeedback,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { addItem, updateItem, getLocations } from '../database/db';

export default function AddEditItemScreen({ route, navigation }) {
  const { mode, item } = route.params || {};
  const isEdit = mode === 'edit';

  const [code, setCode] = useState(item?.code || '');
  const [name, setName] = useState(item?.name || '');
  const [notes, setNotes] = useState(item?.notes || '');
  const [photoUri, setPhotoUri] = useState(item?.photo_uri || null);
  const [locationId, setLocationId] = useState(item?.location_id || null);
  const [locationName, setLocationName] = useState(item?.location_name || '');
  const [locations, setLocations] = useState([]);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [showPhotoPicker, setShowPhotoPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: isEdit ? "Modifier l'objet" : 'Ajouter un objet',
    });
  }, [navigation, isEdit]);

  // Recharge les emplacements à chaque fois qu'on revient sur cet écran
  useFocusEffect(
    useCallback(() => {
      getLocations().then(setLocations);
    }, [])
  );

  // ── Photo ──────────────────────────────────────────────
  const openCamera = async () => {
    setShowPhotoPicker(false);
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission refusée', "Autorise l'accès à la caméra dans les paramètres de l'application.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.75,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled) await savePhoto(result.assets[0].uri);
  };

  const openGallery = async () => {
    setShowPhotoPicker(false);
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission refusée', "Autorise l'accès à la galerie dans les paramètres de l'application.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.75,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled) await savePhoto(result.assets[0].uri);
  };

  const savePhoto = async (uri) => {
    const dir = FileSystem.documentDirectory + 'photos/';
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
    const dest = dir + `photo_${Date.now()}.jpg`;
    await FileSystem.copyAsync({ from: uri, to: dest });
    setPhotoUri(dest);
  };

  // ── Sauvegarde ─────────────────────────────────────────
  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Champ obligatoire', "Le nom de l'objet est requis.");
      return;
    }
    setSaving(true);
    try {
      if (isEdit) {
        await updateItem(item.id, code.trim(), name.trim(), photoUri, locationId, notes.trim());
      } else {
        await addItem(code.trim(), name.trim(), photoUri, locationId, notes.trim());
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
    <>
      <ScrollView
        style={styles.container}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* ── Zone photo ── */}
        <TouchableOpacity
          style={styles.photoContainer}
          onPress={() => setShowPhotoPicker(true)}
          activeOpacity={0.85}
        >
          {photoUri ? (
            <>
              <Image source={{ uri: photoUri }} style={styles.photo} />
              <View style={styles.photoOverlay}>
                <Text style={styles.photoOverlayText}>Changer la photo</Text>
              </View>
              <TouchableOpacity
                style={styles.removePhoto}
                onPress={() => setPhotoUri(null)}
                hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
              >
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>X</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.photoPlaceholder}>
              <Text style={styles.photoIcon}>[ PHOTO ]</Text>
              <Text style={styles.photoHint}>Appuyer pour ajouter une photo</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.form}>
          <Text style={styles.label}>NOM DE L'OBJET *</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Ex: Tournevis, Perceuse, Cable HDMI..."
            returnKeyType="next"
          />

          <Text style={styles.label}>CODE / REFERENCE</Text>
          <TextInput
            style={styles.input}
            value={code}
            onChangeText={setCode}
            placeholder="Ex: OBJ-001, REF-A12..."
            autoCapitalize="characters"
            returnKeyType="next"
          />

          <Text style={styles.label}>EMPLACEMENT</Text>
          <TouchableOpacity
            style={styles.picker}
            onPress={() => setShowLocationPicker(true)}
            activeOpacity={0.7}
          >
            <Text style={locationId ? styles.pickerValue : styles.pickerPlaceholder}>
              {locationId ? locationName : 'Selectionner un emplacement...'}
            </Text>
            <Text style={{ color: '#AAA', fontSize: 20 }}>v</Text>
          </TouchableOpacity>

          <Text style={styles.label}>NOTES</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Informations supplementaires, etat, remarques..."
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
                {isEdit ? 'Enregistrer les modifications' : 'Ajouter l objet'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* ── Modal emplacement ── */}
      <Modal
        visible={showLocationPicker}
        animationType="slide"
        transparent
        onRequestClose={() => setShowLocationPicker(false)}
      >
        <View style={styles.modalContainer}>
          {/* Fond cliquable — séparé du contenu */}
          <TouchableWithoutFeedback onPress={() => setShowLocationPicker(false)}>
            <View style={StyleSheet.absoluteFill} />
          </TouchableWithoutFeedback>

          {/* Feuille de contenu — indépendante du fond */}
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Choisir un emplacement</Text>

            {locations.length === 0 ? (
              <View style={styles.noLocations}>
                <Text style={styles.noLocationsText}>Aucun emplacement cree.</Text>
                <Text style={styles.noLocationsHint}>
                  Cree d'abord un emplacement (atelier, bureau, etc.)
                </Text>
                <TouchableOpacity
                  style={styles.createLocationBtn}
                  onPress={() => {
                    setShowLocationPicker(false);
                    navigation.navigate('AddEditLocation', { mode: 'add' });
                  }}
                >
                  <Text style={styles.createLocationBtnText}>+ Creer un emplacement</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <FlatList
                data={[{ id: null, name: 'Aucun emplacement' }, ...locations]}
                keyExtractor={(loc) => String(loc.id ?? 'null')}
                style={{ maxHeight: 380 }}
                renderItem={({ item: loc }) => (
                  <TouchableOpacity
                    style={[
                      styles.locationRow,
                      locationId === loc.id && styles.locationRowSelected,
                    ]}
                    onPress={() => {
                      setLocationId(loc.id);
                      setLocationName(loc.name);
                      setShowLocationPicker(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.locationRowText,
                        locationId === loc.id && styles.locationRowTextSelected,
                      ]}
                    >
                      {loc.id ? loc.name : '— ' + loc.name + ' —'}
                    </Text>
                    {locationId === loc.id && (
                      <Text style={{ color: '#1565C0', fontWeight: '700' }}>OK</Text>
                    )}
                  </TouchableOpacity>
                )}
              />
            )}

            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setShowLocationPicker(false)}
            >
              <Text style={styles.modalCloseText}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Modal choix photo ── */}
      <Modal
        visible={showPhotoPicker}
        animationType="slide"
        transparent
        onRequestClose={() => setShowPhotoPicker(false)}
      >
        <View style={styles.modalContainer}>
          <TouchableWithoutFeedback onPress={() => setShowPhotoPicker(false)}>
            <View style={StyleSheet.absoluteFill} />
          </TouchableWithoutFeedback>

          <View style={[styles.modalSheet, { paddingBottom: 40 }]}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Ajouter une photo</Text>

            <TouchableOpacity style={styles.photoOption} onPress={openCamera}>
              <Text style={styles.photoOptionIcon}>[ CAM ]</Text>
              <View>
                <Text style={styles.photoOptionLabel}>Appareil photo</Text>
                <Text style={styles.photoOptionSub}>Prendre une nouvelle photo</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.photoOption} onPress={openGallery}>
              <Text style={styles.photoOptionIcon}>[ IMG ]</Text>
              <View>
                <Text style={styles.photoOptionLabel}>Galerie</Text>
                <Text style={styles.photoOptionSub}>Choisir depuis vos photos</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setShowPhotoPicker(false)}
            >
              <Text style={styles.modalCloseText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },

  photoContainer: { backgroundColor: '#EEF2FF', minHeight: 180 },
  photo: { width: '100%', height: 240 },
  photoPlaceholder: {
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoIcon: { fontSize: 24, color: '#1565C0', fontWeight: '700', marginBottom: 10 },
  photoHint: { fontSize: 14, color: '#7B93D3' },
  photoOverlay: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    backgroundColor: 'rgba(0,0,0,0.35)',
    paddingVertical: 10,
    alignItems: 'center',
  },
  photoOverlayText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  removePhoto: {
    position: 'absolute',
    top: 10, right: 10,
    backgroundColor: 'rgba(0,0,0,0.55)',
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },

  form: { padding: 16 },
  label: {
    fontSize: 11, fontWeight: '700', color: '#7B8DB0',
    letterSpacing: 0.8, marginTop: 18, marginBottom: 7,
  },
  input: {
    backgroundColor: '#fff', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 13,
    fontSize: 15, color: '#1A1A2E',
    borderWidth: 1, borderColor: '#E4EAF6', elevation: 1,
  },
  textarea: { height: 100, paddingTop: 12 },
  picker: {
    backgroundColor: '#fff', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 13,
    borderWidth: 1, borderColor: '#E4EAF6', elevation: 1,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  pickerValue: { fontSize: 15, color: '#1A1A2E' },
  pickerPlaceholder: { fontSize: 15, color: '#B0B8CC' },

  saveBtn: {
    backgroundColor: '#1565C0', borderRadius: 12,
    paddingVertical: 17, alignItems: 'center', marginTop: 28, elevation: 4,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },

  // Modals communs
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 22, borderTopRightRadius: 22,
    paddingTop: 12, paddingBottom: 20,
  },
  modalHandle: {
    width: 40, height: 4, backgroundColor: '#DDD',
    borderRadius: 2, alignSelf: 'center', marginBottom: 12,
  },
  modalTitle: {
    textAlign: 'center', fontSize: 17, fontWeight: '700',
    color: '#1A1A2E', marginBottom: 8, paddingHorizontal: 20,
  },
  modalClose: { paddingVertical: 16, alignItems: 'center' },
  modalCloseText: { color: '#1565C0', fontWeight: '600', fontSize: 16 },

  // Location picker
  noLocations: { padding: 24, alignItems: 'center' },
  noLocationsText: { fontSize: 15, fontWeight: '600', color: '#555', marginBottom: 6 },
  noLocationsHint: { fontSize: 13, color: '#999', textAlign: 'center', marginBottom: 20 },
  createLocationBtn: {
    backgroundColor: '#1565C0', borderRadius: 10,
    paddingHorizontal: 24, paddingVertical: 13,
  },
  createLocationBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  locationRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: '#F2F2F2',
  },
  locationRowSelected: { backgroundColor: '#EEF2FF' },
  locationRowText: { fontSize: 15, color: '#444' },
  locationRowTextSelected: { color: '#1565C0', fontWeight: '700' },

  // Photo picker
  photoOption: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 24, paddingVertical: 18,
    borderBottomWidth: 1, borderBottomColor: '#F2F2F2',
  },
  photoOptionIcon: {
    fontSize: 14, color: '#1565C0', fontWeight: '700',
    marginRight: 16, width: 60, textAlign: 'center',
  },
  photoOptionLabel: { fontSize: 16, fontWeight: '600', color: '#1A1A2E', marginBottom: 2 },
  photoOptionSub: { fontSize: 13, color: '#999' },
});
