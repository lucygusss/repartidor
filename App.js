import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationBar } from 'expo-navigation-bar';
import { Platform, View } from 'react-native';
import { PedidoProvider } from './src/context/PedidoContext';
import PerfilRepartidor from './src/screens/PerfilRepartidor';
import PedidosRecientes from './src/screens/PedidosRecientes';
import DetallePedido from './src/screens/DetallePedido';
import SeguimientoEnvios from './src/screens/SeguimientoEnvios';
import LoginScreen from './src/screens/LoginScreen';

export default function App() {
  const [sesion, setSesion] = useState(null);
  const [screen, setScreen] = useState('login');

  const cerrarSesion = () => {
    setSesion(null);
    setScreen('login');
  };

  const navigate = (destino) => {
    if (destino === 'perfil' || destino === 'pedidos' || destino === 'completados' || destino === 'seguimiento') {
      setScreen(destino);
      return;
    }
    if (destino && typeof destino === 'object' && destino.tipo === 'detalle') {
      setScreen(destino);
    }
  };

  const renderScreen = () => {
    if (!sesion) {
      return <LoginScreen onLogin={(datos) => {
        setSesion(datos);
        setScreen('perfil');
      }} />;
    }
    if (screen === 'perfil') {
      return <PerfilRepartidor navigate={navigate} onLogout={cerrarSesion} />;
    }
    if (screen === 'pedidos') {
      return <PedidosRecientes navigate={navigate} tipo="pendientes" />;
    }
    if (screen === 'completados') {
      return <PedidosRecientes navigate={navigate} tipo="completados" />;
    }
    if (screen === 'seguimiento') {
      return <SeguimientoEnvios navigate={navigate} />;
    }
    if (screen && typeof screen === 'object' && screen.tipo === 'detalle') {
      return <DetallePedido navigate={navigate} id={screen.id} volverA={screen.volverA || 'pedidos'} />;
    }
    return <PerfilRepartidor navigate={navigate} />;
  };

  return (
    <PedidoProvider repartidorId={sesion?.usuario?.id || 2}>
      <View style={{ flex: 1, backgroundColor: '#F5F5F5' }}>
        <StatusBar hidden />
        {Platform.OS === 'android' ? <NavigationBar hidden /> : null}
        {renderScreen()}
      </View>
    </PedidoProvider>
  );
}
