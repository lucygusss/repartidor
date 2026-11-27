import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, Alert, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiService } from '../services/api';
import { borrarToken, borrarUsuario, obtenerUsuario } from '../storage';
import { colores, COLORES_ESTADO } from '../theme';
import Boton from '../components/Boton';
import { StatusBar } from 'expo-status-bar';

export default function DashboardScreen({ navigation }) {
  const [usuario, setUsuario] = useState(null);
  const [envios, setEnvios] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    async function init() {
      const u = await obtenerUsuario();
      setUsuario(u);
      cargarEnvios();
    }
    init();
  }, []);

  async function cargarEnvios() {
    try {
      const datos = await apiService.obtenerEnvios();
      setEnvios(Array.isArray(datos) ? datos : []);
    } catch (error) {
      // Si no hay token o error, mostramos vacío
      setEnvios([]);
    } finally {
      setCargando(false);
    }
  }

  async function cerrarSesion() {
    await borrarToken();
    await borrarUsuario();
    navigation.replace('Login');
  }

  const total = envios.length;
  const pendiente = envios.filter((e) => e.estado === 'Pendiente').length;
  const preparacion = envios.filter((e) => e.estado === 'En preparación').length;
  const despachado = envios.filter((e) => e.estado === 'Despachado').length;
  const entregado = envios.filter((e) => e.estado === 'Entregado').length;
  const inconveniente = envios.filter((e) => e.estado === 'Con inconvenientes').length;

  const stats = [
    { label: 'Total', valor: total, color: colores.azul, icon: '📦' },
    { label: 'Pendientes', valor: pendiente, color: colores.naranja, icon: '⏳' },
    { label: 'En Preparación', valor: preparacion, color: colores.azul, icon: '🔧' },
    { label: 'Despachados', valor: despachado, color: colores.verde, icon: '🚚' },
    { label: 'Entregados', valor: entregado, color: colores.verde, icon: '✅' },
    { label: 'Inconvenientes', valor: inconveniente, color: colores.rojo, icon: '⚠️' },
  ];

  if (cargando) {
    return (
      <SafeAreaView style={styles.pantalla}>
        <StatusBar style="dark" />
        <View style={styles.centro}><ActivityIndicator size="large" color={colores.azul} /></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.pantalla}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <View style={styles.headerInfo}>
          <Text style={styles.bienvenido}>Hola, {usuario?.nombre || 'Usuario'}</Text>
          <Text style={styles.subtitulo}>Gestor de Envíos</Text>
        </View>
        <View style={styles.headerActions}>
          <Boton titulo="Cerrar Sesión" tipo="peligro" onPress={cerrarSesion} estilo="pequeno" />
        </View>
      </View>

      <View style={styles.statsContainer}>
        {stats.map((s) => (
          <View key={s.label} style={[styles.statCard, { borderTopColor: s.color }]}>
            <Text style={styles.statIcon}>{s.icon}</Text>
            <Text style={styles.statValor}>{s.valor}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.seccion}>
        <View style={styles.seccionHeader}>
          <Text style={styles.seccionTitulo}>Acciones Rápidas</Text>
        </View>
        <View style={styles.botonesRapidos}>
          <TouchableOpacity style={styles.btnRapido} onPress={() => navigation.navigate('Productos')}>
            <Text style={styles.btnRapidoIcon}>📦</Text>
            <Text style={styles.btnRapidoTexto}>Productos</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnRapido} onPress={() => navigation.navigate('NuevoEnvio')}>
            <Text style={styles.btnRapidoIcon}>➕</Text>
            <Text style={styles.btnRapidoTexto}>Nuevo Envío</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnRapido} onPress={() => navigation.navigate('MisEnvios')}>
            <Text style={styles.btnRapidoIcon}>🚚</Text>
            <Text style={styles.btnRapidoTexto}>Mis Envíos</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnRapido} onPress={() => navigation.navigate('Seguimiento')}>
            <Text style={styles.btnRapidoIcon}>🔍</Text>
            <Text style={styles.btnRapidoTexto}>Seguimiento</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.seccion}>
        <View style={styles.seccionHeader}>
          <Text style={styles.seccionTitulo}>Envíos Recientes</Text>
        </View>
        {envios.length === 0 ? (
          <View style={styles.vacio}>
            <Text style={styles.vacioTexto}>No hay envíos registrados</Text>
          </View>
        ) : (
          <FlatList
            data={envios.slice(0, 5)}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.envioRow} onPress={() => navigation.navigate('DetalleEnvio', { envio: item })}>
                <View style={styles.envioRowInfo}>
                  <Text style={styles.envioCodigo}>{item.codigo_seguimiento || '-'}</Text>
                  <Text style={styles.envioEstado}>{item.estado || '-'}</Text>
                </View>
                <View style={styles.envioRowRight}>
                  <Text style={styles.envioFecha}>{item.fecha_creacion || '-'}</Text>
                  <Text style={styles.envioDestino}>{item.destinatario_nombre || '-'} {item.destinatario_apellido || '-'}</Text>
                </View>
              </TouchableOpacity>
            )}
          />
        )}
      </View>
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
  headerInfo: {
    flex: 1,
  },
  bienvenido: { fontSize: 18, fontWeight: 'bold', color: colores.azulOscuro },
  subtitulo: { fontSize: 13, color: colores.textoSuave },
  headerActions: { alignItems: 'flex-end' },
  statsContainer: {
    padding: 16,
    gap: 12,
  },
  statCard: {
    backgroundColor: colores.blanco,
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    borderTopWidth: 4,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    minWidth: (100 / 6) - 10,
  },
  statIcon: { fontSize: 20, marginBottom: 6 },
  statValor: { fontSize: 22, fontWeight: 'bold', color: colores.azulOscuro },
  statLabel: { fontSize: 11, color: colores.textoSuave, textAlign: 'center', marginTop: 2 },
  seccion: { padding: 16 },
  seccionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  seccionTitulo: { fontSize: 16, fontWeight: 'bold', color: colores.azulOscuro },
  botonesRapidos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  btnRapido: {
    backgroundColor: colores.blanco,
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    width: '48%',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: colores.borde,
  },
  btnRapidoIcon: { fontSize: 24, marginBottom: 6 },
  btnRapidoTexto: { fontSize: 12, fontWeight: '600', color: colores.azulOscuro, textAlign: 'center' },
  envioRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colores.blanco,
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: colores.borde,
  },
  envioRowInfo: { flex: 1 },
  envioCodigo: { fontWeight: 'bold', color: colores.azulOscuro, fontSize: 14 },
  envioEstado: { fontSize: 12, color: colores.textoSuave, marginTop: 2 },
  envioRowRight: { alignItems: 'flex-end' },
  envioFecha: { fontSize: 11, color: colores.textoSuave },
  envioDestino: { fontSize: 12, fontWeight: '600', color: colores.texto, marginTop: 2 },
  vacio: { alignItems: 'center', padding: 40, color: colores.textoSuave },
  vacioTexto: { color: colores.textoSuave, fontSize: 14 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
