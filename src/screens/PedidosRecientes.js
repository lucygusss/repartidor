import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { usePedido } from '../context/PedidoContext';

export default function PedidosRecientes({ navigate, tipo = 'pendientes' }) {
  const { pedidos, completados } = usePedido();
  const mostrarCompletados = tipo === 'completados';
  const lista = mostrarCompletados ? completados : pedidos;

  const obtenerProductos = (pedido) => {
    if (Array.isArray(pedido.productos) && pedido.productos.length > 0) {
      return pedido.productos.map((item) => item.nombre || item.producto || 'Producto').join(', ');
    }
    return pedido.producto || 'Producto no especificado';
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigate('perfil')} accessibilityRole="button">
          <Text style={styles.backText}>‹  Perfil</Text>
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>{mostrarCompletados ? 'Pedidos completados' : 'Pedidos recientes'}</Text>
          <Text style={styles.headerSubtitle}>{lista.length} {lista.length === 1 ? 'pedido' : 'pedidos'}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <Text style={styles.introTitle}>{mostrarCompletados ? 'Historial de entregas' : 'Entregas pendientes'}</Text>
          <Text style={styles.introText}>
            {mostrarCompletados
              ? 'Estos son los pedidos que ya fueron entregados.'
              : 'Seleccioná un pedido para consultar los datos del cliente y la entrega.'}
          </Text>
        </View>

        {lista.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconCircle}>
              <Text style={styles.emptyIcon}>{mostrarCompletados ? '✓' : '□'}</Text>
            </View>
            <Text style={styles.emptyTitle}>{mostrarCompletados ? 'Todavía no hay entregas' : 'No más pedidos'}</Text>
            <Text style={styles.emptyText}>
              {mostrarCompletados
                ? 'Cuando completes una entrega, aparecerá en esta sección.'
                : 'No hay pedidos pendientes en este momento. Volvé a consultar más tarde.'}
            </Text>
            <TouchableOpacity style={styles.backToProfile} onPress={() => navigate('perfil')}>
              <Text style={styles.backToProfileText}>Volver al perfil</Text>
            </TouchableOpacity>
          </View>
        ) : (
          lista.map((pedido) => (
            <TouchableOpacity
              key={pedido.id}
              style={styles.orderCard}
              onPress={() => navigate({ tipo: 'detalle', id: pedido.id, volverA: mostrarCompletados ? 'completados' : 'pedidos' })}
              activeOpacity={0.82}
              accessibilityRole="button"
              accessibilityLabel={`Abrir pedido ${pedido.id}`}
            >
              <View style={styles.orderTop}>
                <Text style={styles.orderNumber}>Pedido #{pedido.id}</Text>
                <View style={[styles.statusBadge, mostrarCompletados ? styles.statusDone : styles.statusPending]}>
                  <Text style={[styles.statusText, mostrarCompletados ? styles.statusDoneText : styles.statusPendingText]}>
                    {mostrarCompletados ? 'Entregado' : 'Pendiente'}
                  </Text>
                </View>
              </View>
              <Text style={styles.customerName}>
                {pedido.cliente?.nombre || 'Cliente'} {pedido.cliente?.apellido || ''}
              </Text>
              <View style={styles.dataLine}>
                <Text style={styles.dataLabel}>DIRECCIÓN</Text>
                <Text style={styles.dataValue}>
                  {pedido.direccion?.calle || 'Dirección no disponible'} {pedido.direccion?.numero || ''}
                  {pedido.direccion?.ciudad ? `, ${pedido.direccion.ciudad}` : ''}
                </Text>
              </View>
              <View style={styles.dataLine}>
                <Text style={styles.dataLabel}>PRODUCTO</Text>
                <Text style={styles.dataValue}>{obtenerProductos(pedido)}</Text>
              </View>
              <View style={styles.orderBottom}>
                <Text style={styles.orderCode}>{pedido.codigoSeguimiento || `PED-${pedido.id}`}</Text>
                <Text style={styles.openDetail}>{mostrarCompletados ? 'Ver pedido' : 'Ver detalle'}  ›</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  header: { backgroundColor: '#FFE600', minHeight: 76, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#D6C100', flexDirection: 'row', alignItems: 'center' },
  backButton: { paddingVertical: 9, paddingRight: 12 },
  backText: { color: '#24517F', fontSize: 15, fontWeight: '800' },
  headerTitleWrap: { flex: 1 },
  headerTitle: { color: '#172B4D', fontSize: 17, fontWeight: '900' },
  headerSubtitle: { color: '#7A8699', fontSize: 12, marginTop: 2 },
  content: { padding: 18, paddingBottom: 32 },
  intro: { marginBottom: 16 },
  introTitle: { color: '#172B4D', fontSize: 22, fontWeight: '900' },
  introText: { color: '#667085', fontSize: 13, lineHeight: 19, marginTop: 5 },
  emptyCard: { backgroundColor: '#FFFFFF', borderRadius: 18, borderWidth: 1, borderColor: '#E6EAF0', padding: 25, alignItems: 'center', marginTop: 25 },
  emptyIconCircle: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#EEF3FA', alignItems: 'center', justifyContent: 'center', marginBottom: 15 },
  emptyIcon: { color: '#315987', fontSize: 35, fontWeight: '800' },
  emptyTitle: { color: '#172B4D', fontSize: 18, fontWeight: '900', textAlign: 'center' },
  emptyText: { color: '#667085', fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 8 },
  backToProfile: { backgroundColor: '#173B6C', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10, marginTop: 18 },
  backToProfileText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  orderCard: { backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#E3E8EF', padding: 16, marginBottom: 12, elevation: 1 },
  orderTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 9 },
  orderNumber: { color: '#173B6C', fontSize: 14, fontWeight: '900' },
  statusBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  statusPending: { backgroundColor: '#FFF3D1' },
  statusDone: { backgroundColor: '#E8F6ED' },
  statusText: { fontSize: 11, fontWeight: '800' },
  statusPendingText: { color: '#936300' },
  statusDoneText: { color: '#187342' },
  customerName: { color: '#26364B', fontSize: 16, fontWeight: '800', marginBottom: 13 },
  dataLine: { marginBottom: 10 },
  dataLabel: { color: '#8792A2', fontSize: 9, fontWeight: '900', letterSpacing: 0.8, marginBottom: 3 },
  dataValue: { color: '#475467', fontSize: 13, lineHeight: 18 },
  orderBottom: { borderTopWidth: 1, borderTopColor: '#EEF0F3', paddingTop: 12, marginTop: 3, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  orderCode: { color: '#8792A2', fontSize: 11, fontWeight: '700' },
  openDetail: { color: '#24517F', fontSize: 12, fontWeight: '900' },
});
