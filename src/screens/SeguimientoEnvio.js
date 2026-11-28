import React, { useState } from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { usePedido } from '../context/PedidoContext';

export default function SeguimientoEnvio({ navigate }) {
  const { getByCodigo } = usePedido();
  const [codigo, setCodigo] = useState('');
  const [resultado, setResultado] = useState(null);
  const [buscando, setBuscando] = useState(false);

  const buscar = () => {
    if (!codigo.trim()) return;
    setBuscando(true);
    setTimeout(() => {
      setBuscando(false);
      const p = getByCodigo(codigo.trim().toUpperCase());
      setResultado(p);
    }, 400);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.btnBack} onPress={() => navigate('perfil')}>
          <Text style={styles.btnBackText}>← Volver</Text>
        </TouchableOpacity>
        <Text style={styles.title}>🔍 Seguimiento</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.formTitle}>Código de seguimiento</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej: ENV-101-A"
            value={codigo}
            onChangeText={setCodigo}
            autoCapitalize="characters"
          />
          <TouchableOpacity style={styles.btnBuscar} onPress={buscar} disabled={buscando}>
            <Text style={styles.btnBuscarText}>{buscando ? 'Buscando...' : 'Buscar envío'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnVerPedidos} onPress={() => navigate('pedidos')}>
            <Text style={styles.btnVerPedidosText}>📦 Ver lista de pedidos</Text>
          </TouchableOpacity>
        </View>

        {resultado && (
          <View style={styles.resultado}>
            <Text style={styles.resultadoTitle}>📦 Pedido #{resultado.id}</Text>
            <View style={styles.grid}>
              <View style={styles.item}><Text style={styles.label}>Cliente</Text><Text style={styles.value}>{resultado.cliente.nombre} {resultado.cliente.apellido || ''}</Text></View>
              <View style={styles.item}><Text style={styles.label}>Producto</Text><Text style={styles.value}>{resultado.producto}</Text></View>
              <View style={styles.item}><Text style={styles.label}>Cantidad</Text><Text style={styles.value}>{resultado.cantidad}</Text></View>
              <View style={styles.item}><Text style={styles.label}>Dirección</Text><Text style={styles.value}>{resultado.direccion.calle} {resultado.direccion.numero}, {resultado.direccion.ciudad}</Text></View>
              <View style={styles.item}><Text style={styles.label}>Estado</Text><Text style={[styles.valorEstado, styles[resultado.estado === 'completado' ? 'estadoCompletado' : 'estadoPendiente']]}>
                {resultado.estado === 'completado' ? '✅ Completado' : '⏳ Pendiente'}
              </Text></View>
              <View style={styles.item}><Text style={styles.label}>Fecha</Text><Text style={styles.value}>{resultado.fecha}</Text></View>
            </View>
            {resultado.estado === 'pendiente' ? (
              <TouchableOpacity style={styles.btnDetalle} onPress={() => navigate({ tipo: 'detalle', id: resultado.id })}>
                <Text style={styles.btnDetalleText}>Ver detalle del pedido</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.aviso}><Text style={styles.avisoText}>✅ Este pedido ya fue entregado.</Text></View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  header: { backgroundColor: '#fff', padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#dfe6e9' },
  btnBack: { padding: 8 },
  btnBackText: { fontSize: 15, color: '#636e72' },
  title: { fontSize: 20, fontWeight: '800', color: '#1a237e' },
  scrollView: { flex: 1 },
  content: { flexGrow: 1, padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 18, borderWidth: 1, borderColor: '#dfe6e9', marginBottom: 16 },
  formTitle: { fontSize: 14, fontWeight: '700', color: '#2d3436', marginBottom: 10 },
  input: { borderWidth: 1, borderColor: '#dfe6e9', borderRadius: 10, padding: 12, fontSize: 14, color: '#2d3436', marginBottom: 14 },
  btnBuscar: { backgroundColor: '#1a237e', borderRadius: 10, padding: 14, alignItems: 'center', marginBottom: 10 },
  btnBuscarText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  btnVerPedidos: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#dfe6e9', borderRadius: 10, padding: 12, alignItems: 'center' },
  btnVerPedidosText: { fontSize: 14, fontWeight: '700', color: '#1a237e' },
  resultado: { backgroundColor: '#fff', borderRadius: 12, padding: 18, borderWidth: 1, borderColor: '#dfe6e9' },
  resultadoTitle: { fontSize: 18, fontWeight: '800', color: '#2d3436', marginBottom: 14 },
  grid: { gap: 10 },
  item: { backgroundColor: '#f8f9fa', borderWidth: 1, borderColor: '#dfe6e9', borderRadius: 10, padding: 12 },
  label: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', color: '#636e72', marginBottom: 4 },
  value: { fontSize: 14, fontWeight: '600', color: '#2d3436' },
  valorEstado: { fontWeight: '800' },
  estadoPendiente: { color: '#b7950b' },
  estadoCompletado: { color: '#00b894' },
  btnDetalle: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#dfe6e9', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 14 },
  btnDetalleText: { fontSize: 14, fontWeight: '700', color: '#1a237e' },
  aviso: { backgroundColor: '#d5f5e3', padding: 12, borderRadius: 10, marginTop: 10 },
  avisoText: { color: '#00b894', fontWeight: '700', textAlign: 'center' },
});
