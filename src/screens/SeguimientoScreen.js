import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, ActivityIndicator, Alert, TouchableOpacity, Platform, KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiService } from '../services/api';
import { colores, COLORES_ESTADO } from '../theme';
import Boton from '../components/Boton';
import { StatusBar } from 'expo-status-bar';

export default function SeguimientoScreen({ navigation }) {
  const [codigo, setCodigo] = useState('');
  const [cargando, setCargando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [historial, setHistorial] = useState([]);

  async function buscarEnvio() {
    const c = codigo.trim();
    if (!c) {
      Alert.alert('Atención', 'Ingresá un código de seguimiento');
      return;
    }

    setCargando(true);
    try {
      const data = await apiService.obtenerEnvioPorCodigo(c);
      setResultado(data);
      setHistorial(data.historial || []);
    } catch (error) {
      Alert.alert('Error', error.message || 'Envío no encontrado');
      setResultado(null);
      setHistorial([]);
    } finally {
      setCargando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.pantalla}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="dark" />
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.volver} onPress={() => navigation.goBack()}>
            <Text style={styles.volverTexto}>← Volver</Text>
          </TouchableOpacity>
          <Text style={styles.titulo}>Seguimiento</Text>
        </View>

        <View style={styles.buscarCard}>
          <Text style={styles.buscarTitulo}>Buscar por Número de Seguimiento</Text>
          <TextInput
            style={styles.inputCodigo}
            placeholder="Ej: ME-0001"
            value={codigo}
            onChangeText={setCodigo}
            autoCapitalize="characters"
          />
          <Boton titulo={cargando ? 'Buscando...' : 'Buscar'} onPress={buscarEnvio} cargando={cargando} />
        </View>

        {resultado && (
          <View style={styles.resultadoCard}>
            <View style={styles.envioResumen}>
              <Text style={styles.codigoGrande}>{resultado.codigo_seguimiento || '-'}</Text>
              <Text style={[styles.estadoTexto, { color: COLORES_ESTADO[resultado.estado] || colores.azul }]}>
                Estado: {resultado.estado || '-'}
              </Text>
              <Text style={styles.dato}>
                <Text style={styles.datoLabel}>Destinatario:</Text>
                <Text>{`${resultado.destinatario_nombre || '-'} ${resultado.destinatario_apellido || '-'}`}</Text>
              </Text>
              <Text style={styles.dato}>
                <Text style={styles.datoLabel}>Dirección:</Text>
                <Text>{`${resultado.direccion_calle || '-'} ${resultado.direccion_numero || '-'}, ${resultado.direccion_ciudad || '-'}`}</Text>
              </Text>
              <Text style={styles.dato}>
                <Text style={styles.datoLabel}>Fecha estimada:</Text>
                <Text>{resultado.fecha_estimada_entrega || '-'}</Text>
              </Text>
            </View>

            <View style={styles.historialContainer}>
              <Text style={styles.historialTitulo}>Historial de Movimientos</Text>
              {historial.length === 0 ? (
                <Text style={styles.historialVacio}>Sin movimientos registrados</Text>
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
        )}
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
  buscarCard: {
    backgroundColor: colores.blanco,
    borderRadius: 12,
    padding: 20,
    margin: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  buscarTitulo: { fontSize: 16, fontWeight: 'bold', color: colores.azulOscuro, marginBottom: 16, textAlign: 'center' },
  inputCodigo: {
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
    color: colores.texto,
    backgroundColor: colores.blanco,
    marginBottom: 16,
    textAlign: 'center',
  },
  resultadoCard: {
    backgroundColor: colores.blanco,
    borderRadius: 12,
    padding: 20,
    margin: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  envioResumen: { marginBottom: 20 },
  codigoGrande: { fontSize: 24, fontWeight: 'bold', color: colores.azulOscuro, marginBottom: 8 },
  estadoTexto: { fontSize: 15, fontWeight: 'bold', marginBottom: 16 },
  dato: { fontSize: 14, color: colores.texto, marginBottom: 6 },
  datoLabel: { fontWeight: '600', color: colores.azulOscuro },
  historialContainer: {},
  historialTitulo: { fontSize: 16, fontWeight: 'bold', color: colores.azulOscuro, marginBottom: 14 },
  historialItem: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colores.borde,
  },
  punto: { width: 12, height: 12, borderRadius: 6, marginRight: 10, marginTop: 2 },
  historialContenido: { flex: 1 },
  historialEstado: { fontWeight: '600', color: colores.azulOscuro, fontSize: 14 },
  historialDesc: { fontSize: 13, color: colores.textoSuave, marginTop: 2 },
  historialFecha: { fontSize: 11, color: colores.textoSuave, marginTop: 2 },
  historialVacio: { color: colores.textoSuave, textAlign: 'center', fontStyle: 'italic' },
});
