import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, ActivityIndicator, Alert, TouchableOpacity, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiService } from '../services/api';
import { colores, COLORES_ESTADO } from '../theme';
import Boton from '../components/Boton';
import { StatusBar } from 'expo-status-bar';

export default function MisEnviosScreen({ navigation }) {
  const [envios, setEnvios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState('');
  const [busqueda, setBusqueda] = useState('');

  const ESTADOS = [
    'Pendiente',
    'En preparación',
    'Despachado',
    'En tránsito',
    'En distribución',
    'Entregado',
    'Cancelado',
    'Con inconvenientes',
  ];

  useEffect(() => {
    cargarEnvios();
  }, []);

  async function cargarEnvios() {
    setCargando(true);
    try {
      const datos = await apiService.obtenerEnvios();
      const lista = Array.isArray(datos) ? datos : [];
      setEnvios(lista);
    } catch (error) {
      setEnvios([]);
    } finally {
      setCargando(false);
    }
  }

  const filtrados = envios.filter((e) => {
    const coincideEstado = !filtroEstado || e.estado === filtroEstado;
    const texto = busqueda.toLowerCase();
    const coincideBusqueda = !texto ||
      (e.codigo_seguimiento && e.codigo_seguimiento.toLowerCase().includes(texto)) ||
      (e.destinatario_nombre && e.destinatario_nombre.toLowerCase().includes(texto));
    return coincideEstado && coincideBusqueda;
  });

  if (cargando) {
    return (
      <SafeAreaView style={styles.pantalla}>
        <StatusBar style="dark" />
        <View style={styles.header}>
          <Text style={styles.titulo}>Mis Envíos</Text>
        </View>
        <View style={styles.centro}><ActivityIndicator size="large" color={colores.azul} /></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.pantalla}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <TouchableOpacity style={styles.volver} onPress={() => navigation.navigate('Dashboard')}>
          <Text style={styles.volverTexto}>← Volver</Text>
        </TouchableOpacity>
        <Text style={styles.titulo}>Mis Envíos</Text>
      </View>

      <View style={styles.filtros}>
        <TextInput
          style={styles.inputBuscar}
          placeholder="Buscar por código o destinatario..."
          value={busqueda}
          onChangeText={setBusqueda}
          autoCapitalize="none"
        />
      </View>

      <View style={styles.chips}>
        <TouchableOpacity style={[styles.chip, filtroEstado === '' && styles.chipActivo]} onPress={() => setFiltroEstado('')}>
          <Text style={[styles.chipTexto, filtroEstado === '' && styles.chipTextoActivo]}>Todos</Text>
        </TouchableOpacity>
        {ESTADOS.map((estado) => (
          <TouchableOpacity key={estado} style={[styles.chip, filtroEstado === estado && styles.chipActivo]} onPress={() => setFiltroEstado(estado)}>
            <Text style={[styles.chipTexto, filtroEstado === estado && styles.chipTextoActivo]}>{estado}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {filtrados.length === 0 ? (
        <View style={styles.vacio}>
          <Text style={styles.vacioTexto}>No se encontraron envíos</Text>
          <Boton titulo="Registrar Nuevo Envío" onPress={() => navigation.navigate('NuevoEnvio')} />
        </View>
      ) : (
        <FlatList
          data={filtrados}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.envioRow} onPress={() => navigation.navigate('DetalleEnvio', { envio: item })}>
              <View style={styles.envioInfo}>
                <Text style={styles.envioCodigo}>{item.codigo_seguimiento || '-'}</Text>
                <Text style={styles.envioDestino}>{item.destinatario_nombre || '-'} {item.destinatario_apellido || '-'}</Text>
              </View>
              <View style={styles.envioEstadoContainer}>
                <Text style={[styles.estadoBadge, { backgroundColor: COLORES_ESTADO[item.estado] || colores.azul }]}>
                  {item.estado || '-'}
                </Text>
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
  filtros: { padding: 16 },
  inputBuscar: {
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: colores.texto,
    backgroundColor: colores.blanco,
  },
  chips: {
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colores.borde,
    backgroundColor: colores.blanco,
  },
  chipActivo: {
    backgroundColor: colores.azul,
    borderColor: colores.azul,
  },
  chipTexto: { fontSize: 12, color: colores.textoSuave, fontWeight: '600' },
  chipTextoActivo: { color: colores.blanco },
  envioRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colores.blanco,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: colores.borde,
  },
  envioInfo: { flex: 1 },
  envioCodigo: { fontWeight: 'bold', color: colores.azulOscuro, fontSize: 15 },
  envioDestino: { fontSize: 13, color: colores.textoSuave, marginTop: 2 },
  envioEstadoContainer: { alignItems: 'flex-end' },
  estadoBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 11,
    fontWeight: 'bold',
    color: '#fff',
  },
  vacio: { alignItems: 'center', padding: 40 },
  vacioTexto: { color: colores.textoSuave, fontSize: 14, marginBottom: 16 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
