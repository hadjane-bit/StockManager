import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

import HomeScreen from './src/screens/HomeScreen';
import ItemDetailScreen from './src/screens/ItemDetailScreen';
import AddEditItemScreen from './src/screens/AddEditItemScreen';
import LocationsScreen from './src/screens/LocationsScreen';
import AddEditLocationScreen from './src/screens/AddEditLocationScreen';

const Stack = createNativeStackNavigator();

const HEADER = {
  headerStyle: { backgroundColor: '#1565C0' },
  headerTintColor: '#fff',
  headerTitleStyle: { fontWeight: '700', fontSize: 17 },
  headerShadowVisible: false,
};

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" backgroundColor="#1565C0" />
      <Stack.Navigator initialRouteName="Home" screenOptions={HEADER}>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: '📦  Gestion de Stock' }}
        />
        <Stack.Screen
          name="ItemDetail"
          component={ItemDetailScreen}
          options={{ title: 'Détail' }}
        />
        <Stack.Screen
          name="AddEditItem"
          component={AddEditItemScreen}
          options={{ title: 'Objet' }}
        />
        <Stack.Screen
          name="Locations"
          component={LocationsScreen}
          options={{ title: '📍  Emplacements' }}
        />
        <Stack.Screen
          name="AddEditLocation"
          component={AddEditLocationScreen}
          options={{ title: 'Emplacement' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
