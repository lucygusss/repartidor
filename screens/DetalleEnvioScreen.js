import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ActivityIndicator, Alert, TouchableOpacity, Platform, KeyboardAvoidingView, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiService } from '../services/api';
import { colores, COLORES_ESTADO } from '../theme';
import Boton from '../components/Boton';
import { StatusBar } from 'expo-status-bar';

export default function DetalleEnvioScreen({ route, navigation }) {
  const { envio } = route.params || {};
  const [cargando, setCargando] = useState(false);
  const [historial, setHistorial] = useState([]);

  async function cambiarEstado(nuevoEstado) {
    const descripcion = prompt(`Cambiar estado a "${nuevoEstado}".\nDescripción (opcional):`) || '';
    setCargando(true);
    try {
      await apiService.actualizarEstadoEnvio(envio.id, nuevoEstado, descripcion);
      // Recargar datos
      const data = await apiService.obtenerEnvioPorCodigo(envio.codigo_seguimiento);
      setHistorial(data.historial || []);
      Alert.alert('Éxito', `Estado actualizado a: ${nuevoEstado}`);
    } catch (error) {
      Alert.alert('Error', error.message || 'Error al actualizar estado');
    } finally {
      setCargando(false);
    }
  }

  if (!envio) {
    return null;
  }

  return (
    <KeyboardAvoidingView style={styles.pantalla} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.volver} onPress={() => navigation.goBack()}>
            <Text style={styles.volverTexto}>← Volver</Text>
          </TouchableOpacity>
          <Text style={styles.titulo}>Detalle del Envío</Text>
        </View>

        <ScrollView style={styles.scroll}>
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.label}>Código de Seguimiento:</Text>
              <Text style={styles.valor}>{envio.codigo_seguimiento || '-'}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Estado Actual:</Text>
              <Text style={[styles.valorEstado, { color: COLORES_ESTADO[envio.estado] || colores.azul }]}>
                {envio.estado || '-'}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Destinatario:</Text>
              <Text style={styles.valor}>
                {`${envio.destinatario_nombre || '-'} ${envio.destinatario_apellido || '-'}`}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>DNI:</Text>
              <Text style={styles.valor}>{envio.destinatario_dni || '-'}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Teléfono:</Text>
              <Text style={styles.valor}>{envio.destinatario_telefono || '-'}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Email:</Text>
              <Text style={styles.valor}>{envio.destinatario_email || '-'}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Dirección:</Text>
              <Text style={styles.valor}>
                {`${envio.direccion_calle || '-'} ${envio.direccion_numero || '-'}, ${envio.direccion_ciudad || '-'}, ${envio.direccion_provincia || '-}`}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Código Postal:</Text>
              <Text style={styles.valor}>{envio.direccion_codigo_postal || '-'}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Fecha Creación:</Text>
              <Text style={styles.valor}>{envio.fecha_creacion || '-'}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Fecha Estimada:</Text>
              <Text style={styles.valor}>{envio.fecha_estimada_entrega || '-'}</Text>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.seccion}>
              <Text style={styles.seccionTitulo}>Historial de Seguimiento</Text>
              {historial.length === 0 ? (
                <Text style={styles.vacioTexto}>Sin movimientos registrados</Text>
              ) : (
                historial.map((h, i) => (
                  <View key={i} style={styles.historialItem}>
                    <View style={[styles.punto, { backgroundColor: COLORES_ESTADO[h.estado] || colores.azul }]} />
                    <View style={styles.historialContenido}>
                      <Text style={styles.historialEstado}>{h.estado || '-'}</Text>
                      <Text style={styles.historialDesc}>{h.descripcion || '-'}</Text>
                      <Text style={styles.historialFecha}>{h.fecha || '-'}</Text>
                    </View>
                  </View>
                ))
              )}
            </View>
          </View>

          <View style={styles.accionesEstado}>
            <Text style={styles.cambiarTitulo}>Cambiar Estado</Text>
            <View style={styles.botonesEstado}>
              {['Pendiente', 'En preparación', 'Despachado', 'En tránsito', 'En distribución', 'Entregado', 'Cancelado', 'Con inconvenientes'].map((estado) => (
                <TouchableOpacity
                  key={estado}
                  style={[styles.btnEstado, envio.estado === estado && styles.btnEstadoActivo]}
                  onPress={() => cambiarEstado(estado)}
                >
                  <Text style={[styles.btnEstadoTexto, envio.estado === estado && styles.btnEstadoTextoActivo]}>{estado}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  container: { flex: 1 },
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
  scroll: { flex: 1 },
  card: {
    backgroundColor: colores.blanco,
    borderRadius: 12,
    padding: 16,
    margin: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colores.borde,
  },
  label: { fontSize: 13, color: colores.textoSuave, fontWeight: '600', flex: 1 },
  valor: { fontSize: 13, color: colores.texto, flex: 2, textAlign: 'right' },
  valorEstado: { fontSize: 13, fontWeight: 'bold', flex: 2, textAlign: 'right' },
  seccion: { marginTop: 16 },
  seccionTitulo: { fontSize: 16, fontWeight: 'bold', color: colores.azulOscuro, marginBottom: 12 },
  historialItem: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colores.borde,
  },
  punto: { width: 12, height: 12, borderRadius: 6, marginRight: 10, marginTop: 2 },
  historialContenido: { flex: 1 },
  historialEstado: { fontWeight: '600', color: colores.azulOscuro, fontSize: 13 },
  historialDesc: { fontSize: 12, color: colores.textoSuave, marginTop: 2 },
  historialFecha: { fontSize: 10, color: colores.textoSuave, marginTop: 1 },
  vacioTexto: { color: colores.textoSuave, textAlign: 'center', fontStyle: 'italic', padding: 20 },
  accionesEstado: {
    backgroundColor: colores.blanco,
    borderRadius: 12,
    padding: 16,
    margin: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  cambiarTitulo: { fontSize: 15, fontWeight: 'bold', color: colores.azulOscuro, marginBottom: 12 },
  botonesEstado: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  btnEstado: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colores.borde,
    backgroundColor: colores.blanco,
  },
  btnEstadoActivo: {
    backgroundColor: colores.azul,
    borderColor: colores.azul,
  },
  btnEstadoTexto: { fontSize: 11, color: colores.textoSuave, fontWeight: '600' },
  btnEstadoTextoActivo: { color: colores.blanco },
});
