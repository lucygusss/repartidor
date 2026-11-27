import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, ActivityIndicator, Alert, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiService } from '../services/api';
import { colores } from '../theme';
import Boton from '../components/Boton';
import { StatusBar } from 'expo-status-bar';

export default function ProductosScreen({ navigation }) {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [buscar, setBuscar] = useState('');

  useEffect(() => {
    cargarProductos();
  }, []);

  async function cargarProductos() {
    setCargando(true);
    try {
      const datos = await apiService.obtenerProductos(100, 0, buscar);
      setProductos(Array.isArray(datos) ? datos : []);
    } catch (error) {
      Alert.alert('Error', error.message || 'Error al cargar productos');
    } finally {
      setCargando(false);
    }
  }

  if (cargando) {
    return (
      <SafeAreaView style={styles.pantalla}>
        <StatusBar style="dark" />
        <View style={styles.header}>
          <TouchableOpacity style={styles.volver} onPress={() => navigation.goBack()}>
            <Text style={styles.volverTexto}>← Volver</Text>
          </TouchableOpacity>
          <Text style={styles.titulo}>Productos</Text>
        </View>
        <View style={styles.centro}><ActivityIndicator size="large" color={colores.azul} /></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.pantalla}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <TouchableOpacity style={styles.volver} onPress={() => navigation.goBack()}>
          <Text style={styles.volverTexto}>← Volver</Text>
        </TouchableOpacity>
        <Text style={styles.titulo}>Productos</Text>
      </View>

      <View style={styles.buscarContainer}>
        <TextInput
          style={styles.inputBuscar}
          placeholder="Buscar productos..."
          value={buscar}
          onChangeText={(t) => { setBuscar(t); cargarProductos(); }}
          autoCapitalize="none"
        />
      </View>

      {productos.length === 0 ? (
        <View style={styles.vacio}>
          <Text style={styles.vacioTexto}>No se encontraron productos</Text>
        </View>
      ) : (
        <FlatList
          data={productos}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.productoCard} onPress={() => navigation.navigate('NuevoEnvio', { productoSeleccionado: item })}>
              <View style={styles.productoInfo}>
                <Text style={styles.productoNombre}>{item.titulo}</Text>
                <Text style={styles.productoDesc}>{item.descripcion || 'Sin descripción'}</Text>
                <Text style={styles.productoPrecio}>$${parseFloat(item.precio || 0).toLocaleString()}</Text>
              </View>
              <View style={styles.productoAccion}>
                <Text style={styles.productoId}>#{item.id}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  header: {
    backgroundColor: colores.blanco,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colores.borde,
  },
  volver: { alignSelf: 'flex-start' },
  volverTexto: { color: colores.azulOscuro, fontWeight: '600', fontSize: 15 },
  titulo: { fontSize: 18, fontWeight: 'bold', color: colores.azulOscuro },
  buscarContainer: { padding: 16 },
  inputBuscar: {
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: colores.texto,
    backgroundColor: colores.blanco,
  },
  productoCard: {
    backgroundColor: colores.blanco,
    borderRadius: 10,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: colores.borde,
  },
  productoInfo: { flex: 1 },
  productoNombre: { fontWeight: 'bold', color: colores.azulOscuro, fontSize: 15, marginBottom: 4 },
  productoDesc: { fontSize: 13, color: colores.textoSuave, marginBottom: 6 },
  productoPrecio: { fontWeight: 'bold', color: colores.azul, fontSize: 14 },
  productoId: { fontSize: 12, color: colores.textoSuave, backgroundColor: colores.gris, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  vacio: { alignItems: 'center', padding: 40 },
  vacioTexto: { color: colores.textoSuave, fontSize: 14 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
