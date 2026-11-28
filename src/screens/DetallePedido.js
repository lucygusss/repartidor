import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { usePedido } from '../context/PedidoContext';

export default function DetallePedido({ navigate, id, volverA = 'pedidos' }) {
  const { getById, marcarCompletado } = usePedido();
  const pedido = getById(id);

  if (!pedido) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigate(volverA)} style={styles.backButton}>
            <Text style={styles.backText}>‹  Pedidos</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Detalle del pedido</Text>
        </View>
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Pedido no encontrado</Text>
          <Text style={styles.emptyText}>El pedido ya no está disponible o sus datos no se pudieron cargar.</Text>
        </View>
      </View>
    );
  }

  const cliente = pedido.cliente || {};
  const direccion = pedido.direccion || {};
  const nombreCliente = `${cliente.nombre || ''} ${cliente.apellido || ''}`.trim() || 'No informado';

  const productos = Array.isArray(pedido.productos) && pedido.productos.length > 0
    ? pedido.productos
    : [{ nombre: pedido.producto || 'Producto no especificado', cantidad: pedido.cantidad ?? 1 }];

  const direccionCompleta = [
    direccion.calle,
    direccion.numero,
    direccion.piso,
    direccion.ciudad,
    direccion.provincia,
    direccion.codigoPostal,
  ].filter(Boolean).join(', ');

  const entregar = () => {
    if (pedido.estado === 'completado') return;
    Alert.alert(
      'Confirmar entrega',
      `¿Confirmás que el pedido #${pedido.id} fue entregado al cliente?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sí, entregar',
          onPress: async () => {
            try {
              await marcarCompletado(pedido.id);
              Alert.alert('Pedido entregado', 'La entrega se registró correctamente.', [
                { text: 'Aceptar', onPress: () => navigate('pedidos') },
              ]);
            } catch (error) {
              Alert.alert('Error', error.message || 'No se pudo registrar la entrega.');
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigate(volverA)} style={styles.backButton}>
          <Text style={styles.backText}>‹  Pedidos</Text>
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Detalle del pedido</Text>
          <Text style={styles.headerSubtitle}>Pedido #{pedido.id}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statusRow}>
          <Text style={styles.sectionEyebrow}>INFORMACIÓN DE ENTREGA</Text>
          <View style={[styles.statusBadge, pedido.estado === 'completado' ? styles.statusDone : styles.statusPending]}>
            <Text style={[styles.statusText, pedido.estado === 'completado' ? styles.statusDoneText : styles.statusPendingText]}>
              {pedido.estado === 'completado' ? 'Entregado' : 'Pendiente'}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Datos del cliente</Text>
          <View style={styles.dataBlock}>
            <Text style={styles.label}>NOMBRE Y APELLIDO</Text>
            <Text style={styles.value}>{nombreCliente}</Text>
          </View>
          <View style={styles.dataBlock}>
            <Text style={styles.label}>TELÉFONO</Text>
            <Text style={styles.value}>{cliente.telefono || 'No informado'}</Text>
          </View>
          <View style={styles.dataBlock}>
            <Text style={styles.label}>CORREO ELECTRÓNICO</Text>
            <Text style={styles.value}>{cliente.email || 'No informado'}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Dirección de entrega</Text>
          <View style={styles.addressBox}>
            <Text style={styles.addressIcon}>⌖</Text>
            <Text style={styles.addressText}>{direccionCompleta || 'Dirección no informada'}</Text>
          </View>
          {direccion.referencia ? (
            <View style={styles.dataBlock}>
              <Text style={styles.label}>REFERENCIA</Text>
              <Text style={styles.value}>{direccion.referencia}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Productos solicitados</Text>
          {productos.map((producto, index) => (
            <View key={`${pedido.id}-producto-${index}`} style={styles.productRow}>
              <View style={styles.productIcon}><Text style={styles.productIconText}>▣</Text></View>
              <View style={styles.productInfo}>
                <Text style={styles.productName}>{producto.nombre || producto.producto || 'Producto'}</Text>
                <Text style={styles.productQuantity}>Cantidad: {producto.cantidad ?? 1} unidad(es)</Text>
              </View>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total de unidades</Text>
            <Text style={styles.totalValue}>
              {productos.reduce((total, producto) => total + Number(producto.cantidad ?? 1), 0)}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Datos del envío</Text>
          <View style={styles.dataBlock}>
            <Text style={styles.label}>CÓDIGO DE SEGUIMIENTO</Text>
            <Text style={styles.value}>{pedido.codigoSeguimiento || `PED-${pedido.id}`}</Text>
          </View>
          <View style={styles.dataBlock}>
            <Text style={styles.label}>FECHA</Text>
            <Text style={styles.value}>{pedido.fecha || 'No informada'}</Text>
          </View>
        </View>

        {pedido.estado !== 'completado' ? (
          <TouchableOpacity style={styles.deliverButton} onPress={entregar} activeOpacity={0.85}>
            <Text style={styles.deliverButtonText}>✓  Pedido entregado</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.completedNotice}>
            <Text style={styles.completedNoticeText}>✓  Este pedido ya fue entregado.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  header: { minHeight: 76, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#FFE600', borderBottomWidth: 1, borderBottomColor: '#D6C100', flexDirection: 'row', alignItems: 'center' },
  backButton: { paddingVertical: 9, paddingRight: 12 },
  backText: { color: '#24517F', fontSize: 15, fontWeight: '800' },
  headerTitleWrap: { flex: 1 },
  headerTitle: { color: '#172B4D', fontSize: 17, fontWeight: '900' },
  headerSubtitle: { color: '#7A8699', fontSize: 12, marginTop: 2 },
  content: { padding: 18, paddingBottom: 35 },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13 },
  sectionEyebrow: { color: '#8792A2', fontSize: 10, fontWeight: '900', letterSpacing: 0.8 },
  statusBadge: { borderRadius: 20, paddingHorizontal: 11, paddingVertical: 6 },
  statusPending: { backgroundColor: '#FFF3D1' },
  statusDone: { backgroundColor: '#E8F6ED' },
  statusText: { fontSize: 11, fontWeight: '800' },
  statusPendingText: { color: '#936300' },
  statusDoneText: { color: '#187342' },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#E3E8EF', padding: 17, marginBottom: 13 },
  sectionTitle: { color: '#173B6C', fontSize: 15, fontWeight: '900', marginBottom: 14 },
  dataBlock: { marginBottom: 12 },
  label: { color: '#8792A2', fontSize: 9, fontWeight: '900', letterSpacing: 0.8, marginBottom: 4 },
  value: { color: '#26364B', fontSize: 14, fontWeight: '600', lineHeight: 20 },
  addressBox: { backgroundColor: '#F1F5FA', borderRadius: 12, padding: 13, flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  addressIcon: { color: '#24517F', fontSize: 25, fontWeight: '900', marginRight: 10 },
  addressText: { flex: 1, color: '#26364B', fontSize: 14, fontWeight: '600', lineHeight: 20 },
  productRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#EEF0F3' },
  productIcon: { width: 40, height: 40, borderRadius: 11, backgroundColor: '#EEF3FA', alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  productIconText: { color: '#24517F', fontSize: 20, fontWeight: '900' },
  productInfo: { flex: 1 },
  productName: { color: '#26364B', fontSize: 14, fontWeight: '800' },
  productQuantity: { color: '#667085', fontSize: 12, marginTop: 3 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 13 },
  totalLabel: { color: '#667085', fontSize: 13, fontWeight: '700' },
  totalValue: { color: '#173B6C', fontSize: 16, fontWeight: '900' },
  deliverButton: { minHeight: 54, backgroundColor: '#18864B', borderRadius: 13, justifyContent: 'center', alignItems: 'center', marginTop: 3 },
  deliverButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '900' },
  completedNotice: { backgroundColor: '#E8F6ED', borderRadius: 12, padding: 15, alignItems: 'center', marginTop: 3 },
  completedNoticeText: { color: '#187342', fontSize: 14, fontWeight: '800' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 25 },
  emptyTitle: { color: '#172B4D', fontSize: 19, fontWeight: '900', textAlign: 'center' },
  emptyText: { color: '#667085', fontSize: 14, lineHeight: 20, textAlign: 'center', marginTop: 8 },
});
