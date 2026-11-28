import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { consultarSeguimiento } from '../api';

export default function SeguimientoEnvios({ navigate }) {
  const [codigo, setCodigo] = useState('');
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState('');
  const [buscando, setBuscando] = useState(false);

  const buscar = async () => {
    const limpio = codigo.trim().toUpperCase();
    if (!limpio) {
      setError('Ingresá un código de seguimiento.');
      return;
    }
    setBuscando(true);
    setError('');
    setResultado(null);
    try {
      setResultado(await consultarSeguimiento(limpio));
    } catch (e) {
      setError(e.message);
    } finally {
      setBuscando(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigate('perfil')}>
          <Text style={styles.backText}>‹ Perfil</Text>
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Seguimiento de envíos</Text>
          <Text style={styles.headerSubtitle}>Consulta por código</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.searchCard}>
          <Text style={styles.searchLabel}>CÓDIGO DE SEGUIMIENTO</Text>
          <TextInput
            style={styles.input}
            value={codigo}
            onChangeText={setCodigo}
            placeholder="Ej: ME-0005"
            placeholderTextColor="#8D99A8"
            autoCapitalize="characters"
          />
          <TouchableOpacity style={styles.searchButton} onPress={buscar} disabled={buscando}>
            {buscando
              ? <ActivityIndicator color="#FFFFFF" />
              : <Text style={styles.searchButtonText}>Consultar envío</Text>}
          </TouchableOpacity>
        </View>

        {error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {resultado ? (
          <View style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <View>
                <Text style={styles.resultLabel}>ENVÍO</Text>
                <Text style={styles.resultCode}>{resultado.codigo_seguimiento}</Text>
              </View>
              <View style={[styles.status, resultado.estado === 'Entregado' ? styles.delivered : styles.pending]}>
                <Text style={styles.statusText}>
                  {resultado.estado === 'Entregado' ? 'Entregado' : resultado.estado}
                </Text>
              </View>
            </View>

            <Text style={styles.timelineTitle}>Historial</Text>
            {resultado.historial?.length ? resultado.historial.map((item, index) => (
              <View key={`${item.estado}-${index}`} style={styles.timelineItem}>
                <View style={styles.timelineDot} />
                <View style={styles.timelineCopy}>
                  <Text style={styles.timelineState}>{item.estado}</Text>
                  <Text style={styles.timelineDescription}>{item.descripcion || 'Actualización del envío'}</Text>
                  {item.fecha ? <Text style={styles.timelineDate}>{item.fecha}</Text> : null}
                </View>
              </View>
            )) : (
              <Text style={styles.emptyHistory}>Todavía no hay movimientos registrados.</Text>
            )}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  header: { minHeight: 76, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#FFE600', flexDirection: 'row', alignItems: 'center' },
  backButton: { paddingVertical: 9, paddingRight: 12 },
  backText: { color: '#2D3277', fontSize: 15, fontWeight: '800' },
  headerTitleWrap: { flex: 1 },
  headerTitle: { color: '#2D3277', fontSize: 17, fontWeight: '900' },
  headerSubtitle: { color: '#5E668B', fontSize: 12, marginTop: 2 },
  content: { padding: 18, paddingBottom: 35 },
  searchCard: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#E6E6E6' },
  searchLabel: { color: '#6F7585', fontSize: 10, fontWeight: '900', letterSpacing: 0.8, marginBottom: 8 },
  input: { height: 48, borderRadius: 8, borderWidth: 1, borderColor: '#CCC', paddingHorizontal: 14, color: '#333', backgroundColor: '#FFFFFF' },
  searchButton: { height: 48, borderRadius: 8, backgroundColor: '#3483FA', justifyContent: 'center', alignItems: 'center', marginTop: 12 },
  searchButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '900' },
  errorCard: { backgroundColor: '#FFF1F0', borderRadius: 10, borderWidth: 1, borderColor: '#F4C7C3', padding: 14, marginTop: 14 },
  errorText: { color: '#B42318', textAlign: 'center', fontWeight: '700' },
  resultCard: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#E6E6E6', marginTop: 14 },
  resultHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#EEEEEE', paddingBottom: 14 },
  resultLabel: { color: '#8A8A8A', fontSize: 9, fontWeight: '900', letterSpacing: 0.8 },
  resultCode: { color: '#3483FA', fontSize: 18, fontWeight: '900', marginTop: 3 },
  status: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7 },
  delivered: { backgroundColor: '#E7F6EC' },
  pending: { backgroundColor: '#FFF4CC' },
  statusText: { color: '#2D3277', fontSize: 11, fontWeight: '900' },
  timelineTitle: { color: '#333', fontSize: 15, fontWeight: '900', marginTop: 15, marginBottom: 12 },
  timelineItem: { flexDirection: 'row', minHeight: 62 },
  timelineDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#3483FA', marginTop: 3, marginRight: 12 },
  timelineCopy: { flex: 1, borderLeftWidth: 1, borderLeftColor: '#D9E4F5', paddingLeft: 12, paddingBottom: 12 },
  timelineState: { color: '#2D3277', fontSize: 14, fontWeight: '900' },
  timelineDescription: { color: '#555', fontSize: 12, marginTop: 3 },
  timelineDate: { color: '#999', fontSize: 11, marginTop: 4 },
  emptyHistory: { color: '#777', textAlign: 'center', padding: 12 },
});
