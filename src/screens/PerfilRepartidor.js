import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { usePedido } from '../context/PedidoContext';

export default function PerfilRepartidor({ navigate, onLogout }) {
  const { pedidos, completados, repartidor: perfil, cargando, error, cargar } = usePedido();
  const repartidor = perfil || {
    nombre: cargando ? 'Cargando perfil...' : 'Repartidor',
    email: '',
    telefono: '',
    vehiculo: '',
  };

  const iniciales = (repartidor.nombre || 'R')
    .trim()
    .split(/\s+/)
    .map((parte) => parte[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.brand}>Envíos<Text style={styles.brandAccent}>Rep</Text></Text>
          <Text style={styles.topSubtitle}>Panel del repartidor</Text>
        </View>
        <View style={styles.onlineBadge}>
          <View style={styles.onlineDot} />
          <Text style={styles.onlineText}>Activo</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {error ? (
          <TouchableOpacity style={styles.errorCard} onPress={cargar} activeOpacity={0.85}>
            <Text style={styles.errorTitle}>No se pudo cargar la información</Text>
            <Text style={styles.errorText}>{error}</Text>
            <Text style={styles.errorRetry}>Tocá para reintentar</Text>
          </TouchableOpacity>
        ) : null}
        <View style={styles.welcome}>
          <Text style={styles.eyebrow}>CUENTA PERSONAL</Text>
          <Text style={styles.heading}>Mi perfil</Text>
          <Text style={styles.description}>Consultá tus datos y administrá tus entregas.</Text>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{iniciales}</Text>
          </View>
          <Text style={styles.name}>{repartidor.nombre}</Text>
          <Text style={styles.email}>{repartidor.email}</Text>
          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIcon}><Text style={styles.iconText}>☎</Text></View>
            <View style={styles.infoTextWrap}>
              <Text style={styles.label}>TELÉFONO</Text>
              <Text style={styles.value}>{repartidor.telefono || 'No informado'}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}><Text style={styles.iconText}>⌖</Text></View>
            <View style={styles.infoTextWrap}>
              <Text style={styles.label}>VEHÍCULO</Text>
              <Text style={styles.value}>{repartidor.vehiculo || 'No informado'}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}><Text style={styles.iconText}>⌂</Text></View>
            <View style={styles.infoTextWrap}>
              <Text style={styles.label}>ZONA DE TRABAJO</Text>
              <Text style={styles.value}>{repartidor.zona || 'No informada'}</Text>
            </View>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{pedidos.length}</Text>
            <Text style={styles.statLabel}>Pendientes</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{completados.length}</Text>
            <Text style={styles.statLabel}>Completados</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>GESTIÓN DE PEDIDOS</Text>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Ver pedidos recientes"
          style={styles.primaryButton}
          onPress={() => navigate('pedidos')}
          activeOpacity={0.85}
        >
          <View style={styles.buttonIcon}><Text style={styles.buttonIconText}>▣</Text></View>
          <View style={styles.buttonCopy}>
            <Text style={styles.primaryButtonTitle}>Pedidos recientes</Text>
            <Text style={styles.primaryButtonSubtitle}>Consultar entregas pendientes</Text>
          </View>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Ver pedidos completados"
          style={styles.secondaryButton}
          onPress={() => navigate('completados')}
          activeOpacity={0.85}
        >
          <View style={[styles.buttonIcon, styles.completedIcon]}><Text style={styles.completedIconText}>✓</Text></View>
          <View style={styles.buttonCopy}>
            <Text style={styles.secondaryButtonTitle}>Pedidos completados</Text>
            <Text style={styles.secondaryButtonSubtitle}>Consultar entregas realizadas</Text>
          </View>
          <Text style={styles.arrowDark}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Consultar seguimiento de envíos"
          style={styles.secondaryButton}
          onPress={() => navigate('seguimiento')}
          activeOpacity={0.85}
        >
          <View style={[styles.buttonIcon, styles.completedIcon]}><Text style={styles.completedIconText}>◎</Text></View>
          <View style={styles.buttonCopy}>
            <Text style={styles.secondaryButtonTitle}>Seguimiento de envíos</Text>
            <Text style={styles.secondaryButtonSubtitle}>Consultar un código y su historial</Text>
          </View>
          <Text style={styles.arrowDark}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Cerrar sesión"
          style={styles.logoutButton}
          onPress={onLogout}
          activeOpacity={0.85}
        >
          <Text style={styles.logoutText}>Cerrar sesión</Text>
        </TouchableOpacity>
        <Text style={styles.footer}>EnvíosRep · Aplicación para repartidores</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  errorCard: { backgroundColor: '#FFF1F0', borderWidth: 1, borderColor: '#F4C7C3', borderRadius: 10, padding: 13, marginBottom: 14 },
  errorTitle: { color: '#B42318', fontSize: 13, fontWeight: '900', textAlign: 'center' },
  errorText: { color: '#8D2A24', fontSize: 12, marginTop: 4, textAlign: 'center' },
  errorRetry: { color: '#3483FA', fontSize: 12, fontWeight: '900', marginTop: 6, textAlign: 'center' },
  topBar: { minHeight: 76, paddingHorizontal: 20, paddingVertical: 14, backgroundColor: '#FFE600', borderBottomWidth: 1, borderBottomColor: '#D6C100', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { fontSize: 22, fontWeight: '900', color: '#2D3277', letterSpacing: -0.5 },
  brandAccent: { color: '#3483FA' },
  topSubtitle: { color: '#667085', fontSize: 12, marginTop: 2 },
  onlineBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#EAF7EF', paddingHorizontal: 11, paddingVertical: 7, borderRadius: 20 },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#239653', marginRight: 6 },
  onlineText: { color: '#187342', fontSize: 12, fontWeight: '700' },
  content: { padding: 20, paddingBottom: 32 },
  welcome: { marginBottom: 18 },
  eyebrow: { color: '#B17C00', fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  heading: { color: '#172B4D', fontSize: 27, fontWeight: '900', marginTop: 5 },
  description: { color: '#667085', fontSize: 14, lineHeight: 20, marginTop: 4 },
  profileCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: '#E6EAF0', elevation: 2 },
  avatar: { width: 94, height: 94, borderRadius: 47, backgroundColor: '#FCE7A6', borderWidth: 4, borderColor: '#FFF5D6', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarText: { color: '#173B6C', fontSize: 29, fontWeight: '900' },
  name: { color: '#172B4D', fontSize: 20, fontWeight: '800', textAlign: 'center' },
  email: { color: '#667085', fontSize: 13, marginTop: 4, textAlign: 'center' },
  divider: { height: 1, backgroundColor: '#EDF0F4', width: '100%', marginVertical: 18 },
  infoRow: { width: '100%', flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  infoIcon: { width: 38, height: 38, borderRadius: 11, backgroundColor: '#EEF3FA', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  iconText: { color: '#244D7D', fontSize: 20, fontWeight: '700' },
  infoTextWrap: { flex: 1 },
  label: { color: '#8792A2', fontSize: 10, fontWeight: '800', letterSpacing: 0.8, marginBottom: 3 },
  value: { color: '#26364B', fontSize: 14, fontWeight: '600' },
  statsRow: { flexDirection: 'row', marginTop: 14, marginBottom: 23 },
  statCard: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#E6EAF0', padding: 15, alignItems: 'center', marginHorizontal: 4 },
  statNumber: { color: '#173B6C', fontSize: 23, fontWeight: '900' },
  statLabel: { color: '#667085', fontSize: 12, marginTop: 3, fontWeight: '600' },
  sectionTitle: { color: '#8792A2', fontSize: 11, fontWeight: '800', letterSpacing: 1, marginBottom: 10 },
  primaryButton: { backgroundColor: '#3483FA', borderRadius: 14, padding: 15, flexDirection: 'row', alignItems: 'center', marginBottom: 10, minHeight: 76 },
  buttonIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: '#2D3277', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  buttonIconText: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' },
  buttonCopy: { flex: 1 },
  primaryButtonTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  primaryButtonSubtitle: { color: '#D6E2F0', fontSize: 12, marginTop: 3 },
  arrow: { color: '#FFFFFF', fontSize: 28, marginLeft: 8 },
  secondaryButton: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#DCE3EC', padding: 15, flexDirection: 'row', alignItems: 'center', marginBottom: 18, minHeight: 76 },
  completedIcon: { backgroundColor: '#E9F6EE' },
  completedIconText: { color: '#21834A', fontSize: 23, fontWeight: '900' },
  secondaryButtonTitle: { color: '#20344F', fontSize: 15, fontWeight: '800' },
  secondaryButtonSubtitle: { color: '#667085', fontSize: 12, marginTop: 3 },
  arrowDark: { color: '#52647B', fontSize: 28, marginLeft: 8 },
  logoutButton: { minHeight: 50, borderRadius: 12, borderWidth: 1, borderColor: '#E2B6B6', backgroundColor: '#FFF8F8', justifyContent: 'center', alignItems: 'center' },
  logoutText: { color: '#B42318', fontSize: 14, fontWeight: '800' },
  footer: { textAlign: 'center', color: '#98A2B3', fontSize: 11, marginTop: 20 },
});
