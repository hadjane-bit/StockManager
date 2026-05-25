import React, { useState, useCallback, useLayoutEffect } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  StyleSheet, Modal, TouchableWithoutFeedback,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getItems, getLocations } from '../database/db';
import ItemCard from '../components/ItemCard';

export default function HomeScreen({ navigation }) {
  const [items, setItems]             = useState([]);
  const [search, setSearch]           = useState('');
  const [locations, setLocations]     = useState([]);
  const [locSearch, setLocSearch]     = useState('');      // recherche dans le modal
  const [activeLocId, setActiveLocId] = useState(null);
  const [activeLocName, setActiveLocName] = useState('');
  const [showLocModal, setShowLocModal] = useState(false);
  const [hasFilter, setHasFilter]     = useState(false);
  const [loading, setLoading]         = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate('Locations')}
          style={{ marginRight: 12 }}
        >
          <Text style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}>
            Emplacements
          </Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      getLocations().then(setLocations);
    }, [])
  );

  const runSearch = useCallback(async (text, locId) => {
    setLoading(true);
    try {
      const data = await getItems(text.trim(), locId);
      setItems(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSearch = (text) => {
    setSearch(text);
    const active = text.trim().length > 0 || activeLocId !== null;
    setHasFilter(active);
    if (active) runSearch(text, activeLocId);
    else setItems([]);
  };

  const selectLocation = (loc) => {
    setShowLocModal(false);
    setLocSearch('');
    if (loc === null) {
      // "Tous les emplacements" → effacer le filtre emplacement
      setActiveLocId(null);
      setActiveLocName('');
      const active = search.trim().length > 0;
      setHasFilter(active);
      if (active) runSearch(search, null);
      else setItems([]);
    } else {
      setActiveLocId(loc.id);
      setActiveLocName(loc.name);
      setHasFilter(true);
      runSearch(search, loc.id);
    }
  };

  const clearAll = () => {
    setSearch('');
    setActiveLocId(null);
    setActiveLocName('');
    setHasFilter(false);
    setItems([]);
  };

  // Emplacements filtrés dans le modal selon la saisie
  const filteredLocations = locSearch.trim()
    ? locations.filter((l) =>
        l.name.toLowerCase().includes(locSearch.toLowerCase())
      )
    : locations;

  return (
    <View style={styles.container}>

      {/* ── En-tête : recherche + bouton emplacement ── */}
      <View style={styles.header}>
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher par nom ou code..."
            placeholderTextColor="#A0A8C0"
            value={search}
            onChangeText={handleSearch}
            returnKeyType="search"
          />
          {(search.length > 0 || activeLocId !== null) && (
            <TouchableOpacity onPress={clearAll} style={styles.clearBtn}>
              <Text style={styles.clearBtnText}>X</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Bouton emplacement */}
        <TouchableOpacity
          style={[styles.locChip, activeLocId !== null && styles.locChipActive]}
          onPress={() => { setLocSearch(''); setShowLocModal(true); }}
          activeOpacity={0.8}
        >
          <Text style={[styles.locChipText, activeLocId !== null && styles.locChipTextActive]}>
            {activeLocId !== null ? `  ${activeLocName}` : '  Emplacement'}
          </Text>
          {activeLocId !== null && (
            <TouchableOpacity
              onPress={() => selectLocation(null)}
              hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
              style={styles.locChipClear}
            >
              <Text style={styles.locChipClearText}>x</Text>
            </TouchableOpacity>
          )}
        </TouchableOpacity>
      </View>

      {/* ── Écran d'accueil ── */}
      {!hasFilter && (
        <View style={styles.welcome}>
          <Text style={styles.welcomeTitle}>Gestion de Stock</Text>
          <Text style={styles.welcomeSub}>
            Recherche un objet par nom ou code,{'\n'}ou filtre par emplacement
          </Text>
          <View style={styles.divider} />
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => navigation.navigate('AddEditItem', { mode: 'add' })}
          >
            <Text style={styles.addBtnText}>+ Ajouter un objet</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.managBtn}
            onPress={() => navigation.navigate('Locations')}
          >
            <Text style={styles.managBtnText}>Gerer les emplacements</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ── Résultats ── */}
      {hasFilter && (
        <>
          {loading ? (
            <View style={styles.loadingRow}>
              <Text style={styles.loadingText}>Recherche...</Text>
            </View>
          ) : (
            <FlatList
              data={items}
              keyExtractor={(item) => String(item.id)}
              contentContainerStyle={
                items.length === 0 ? styles.emptyFlex : { paddingBottom: 100 }
              }
              renderItem={({ item }) => (
                <ItemCard
                  item={item}
                  onPress={() => navigation.navigate('ItemDetail', { itemId: item.id })}
                />
              )}
              ListHeaderComponent={
                items.length > 0 ? (
                  <Text style={styles.resultsCount}>
                    {items.length} objet{items.length > 1 ? 's' : ''}
                    {activeLocName ? ` · ${activeLocName}` : ''}
                    {search.trim() ? ` · "${search}"` : ''}
                  </Text>
                ) : null
              }
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyTitle}>Aucun résultat</Text>
                  <Text style={styles.emptySubtitle}>
                    {activeLocName && !search.trim()
                      ? `"${activeLocName}" ne contient aucun objet`
                      : 'Aucun objet correspond à ta recherche'}
                  </Text>
                  <TouchableOpacity
                    style={styles.addFromEmpty}
                    onPress={() => navigation.navigate('AddEditItem', { mode: 'add' })}
                  >
                    <Text style={styles.addFromEmptyText}>+ Ajouter un objet</Text>
                  </TouchableOpacity>
                </View>
              }
            />
          )}
          {!loading && items.length > 0 && (
            <TouchableOpacity
              style={styles.fab}
              onPress={() => navigation.navigate('AddEditItem', { mode: 'add' })}
              activeOpacity={0.85}
            >
              <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
          )}
        </>
      )}

      {/* ── Modal choix emplacement ── */}
      <Modal
        visible={showLocModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowLocModal(false)}
      >
        <View style={styles.modalContainer}>
          <TouchableWithoutFeedback onPress={() => setShowLocModal(false)}>
            <View style={StyleSheet.absoluteFill} />
          </TouchableWithoutFeedback>

          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Choisir un emplacement</Text>

            {/* Recherche dans le modal */}
            <View style={styles.modalSearchWrap}>
              <TextInput
                style={styles.modalSearchInput}
                placeholder="Rechercher un emplacement..."
                placeholderTextColor="#AAA"
                value={locSearch}
                onChangeText={setLocSearch}
                autoFocus
              />
            </View>

            <FlatList
              data={[{ id: '__all__', name: 'Tous les emplacements' }, ...filteredLocations]}
              keyExtractor={(l) => String(l.id)}
              style={{ maxHeight: 380 }}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item: loc }) => {
                const isAll = loc.id === '__all__';
                const isActive = isAll
                  ? activeLocId === null
                  : loc.id === activeLocId;
                return (
                  <TouchableOpacity
                    style={[styles.locRow, isActive && styles.locRowActive]}
                    onPress={() => selectLocation(isAll ? null : loc)}
                  >
                    <Text style={[styles.locRowText, isActive && styles.locRowTextActive]}>
                      {isAll ? loc.name : loc.name}
                    </Text>
                    {isActive && <Text style={styles.locRowCheck}>OK</Text>}
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                <View style={{ padding: 24, alignItems: 'center' }}>
                  <Text style={{ color: '#999' }}>Aucun emplacement trouvé</Text>
                </View>
              }
            />

            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setShowLocModal(false)}
            >
              <Text style={styles.modalCloseText}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },

  // En-tête
  header: { backgroundColor: '#1565C0', paddingBottom: 12 },
  searchRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 12, paddingTop: 10,
  },
  searchInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 10, paddingHorizontal: 16, paddingVertical: 11,
    fontSize: 15, color: '#fff',
  },
  clearBtn: {
    marginLeft: 10,
    backgroundColor: 'rgba(255,255,255,0.25)',
    width: 30, height: 30, borderRadius: 15,
    alignItems: 'center', justifyContent: 'center',
  },
  clearBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },

  // Chip emplacement
  locChip: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: 12, marginTop: 8,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20, paddingVertical: 7, paddingHorizontal: 14,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
    alignSelf: 'flex-start',
  },
  locChipActive: { backgroundColor: '#fff', borderColor: '#fff' },
  locChipText: { color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: '600' },
  locChipTextActive: { color: '#1565C0' },
  locChipClear: { marginLeft: 8 },
  locChipClearText: { color: '#1565C0', fontWeight: '700', fontSize: 12 },

  // Accueil
  welcome: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 32, paddingBottom: 40,
  },
  welcomeTitle: { fontSize: 26, fontWeight: '800', color: '#1A1A2E', marginBottom: 10 },
  welcomeSub: { fontSize: 15, color: '#888', textAlign: 'center', lineHeight: 22 },
  divider: {
    width: 50, height: 3, backgroundColor: '#1565C0',
    borderRadius: 2, marginVertical: 30, opacity: 0.4,
  },
  addBtn: {
    backgroundColor: '#1565C0', borderRadius: 12,
    paddingVertical: 15, width: '100%', alignItems: 'center',
    marginBottom: 12, elevation: 4,
  },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  managBtn: {
    borderRadius: 12, paddingVertical: 13,
    width: '100%', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#1565C0',
  },
  managBtnText: { color: '#1565C0', fontWeight: '600', fontSize: 15 },

  // Chargement / résultats
  loadingRow: { paddingVertical: 30, alignItems: 'center' },
  loadingText: { color: '#888', fontSize: 15 },
  resultsCount: { fontSize: 13, color: '#888', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 },
  emptyFlex: { flex: 1 },
  emptyContainer: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingTop: 60, paddingHorizontal: 32,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#555', marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: '#999', textAlign: 'center', marginBottom: 24 },
  addFromEmpty: {
    backgroundColor: '#1565C0', borderRadius: 10,
    paddingVertical: 13, paddingHorizontal: 28,
  },
  addFromEmptyText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  // FAB
  fab: {
    position: 'absolute', right: 20, bottom: 28,
    backgroundColor: '#1565C0', width: 60, height: 60, borderRadius: 30,
    alignItems: 'center', justifyContent: 'center', elevation: 8,
  },
  fabText: { color: '#fff', fontSize: 34, fontWeight: '300', lineHeight: 38 },

  // Modal
  modalContainer: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 22, borderTopRightRadius: 22,
    paddingTop: 12, paddingBottom: 30,
  },
  modalHandle: {
    width: 40, height: 4, backgroundColor: '#DDD',
    borderRadius: 2, alignSelf: 'center', marginBottom: 12,
  },
  modalTitle: {
    textAlign: 'center', fontSize: 17, fontWeight: '700',
    color: '#1A1A2E', marginBottom: 12,
  },
  modalSearchWrap: { paddingHorizontal: 16, marginBottom: 8 },
  modalSearchInput: {
    backgroundColor: '#F0F4FF', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 11,
    fontSize: 15, color: '#1A1A2E',
    borderWidth: 1, borderColor: '#E4EAF6',
  },
  locRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: '#F2F2F2',
  },
  locRowActive: { backgroundColor: '#EEF2FF' },
  locRowText: { fontSize: 15, color: '#333' },
  locRowTextActive: { color: '#1565C0', fontWeight: '700' },
  locRowCheck: { color: '#1565C0', fontWeight: '700' },
  modalClose: { paddingVertical: 16, alignItems: 'center' },
  modalCloseText: { color: '#1565C0', fontWeight: '600', fontSize: 16 },
});
