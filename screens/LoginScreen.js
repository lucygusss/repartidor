import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { apiService } from '../services/api';
import { guardarToken, guardarUsuario } from '../storage';
import { colores } from '../theme';
import Boton from '../components/Boton';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);

  async function iniciarSesion() {
    if (!email.trim() || !password) {
      Alert.alert('Atención', 'Completá email y contraseña');
      return;
    }

    setCargando(true);
    try {
      const datos = await apiService.login(email.trim(), password);
      await guardarToken(datos.token);
      await guardarUsuario(datos.usuario);
      navigation.replace('Dashboard');
    } catch (error) {
      Alert.alert('Error de acceso', error.message || 'Credenciales incorrectas');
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
      <View style={styles.encabezado}>
        <Text style={styles.logo}>Mercado<br/>Envíos</Text>
        <Text style={styles.subtitulo}>Gestión de Envíos</Text>
      </View>

      <View style={styles.tarjeta}>
        <Text style={styles.titulo}>Iniciar Sesión</Text>

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={colores.textoSuave}
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.input}
          placeholder="Contraseña"
          placeholderTextColor={colores.textoSuave}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Boton
          titulo={cargando ? 'Ingresando...' : 'Ingresar'}
          onPress={iniciarSesion}
          cargando={cargando}
        />

        <View style={{ height: 12 }} />
        <TouchableOpacity onPress={() => navigation.navigate('Registro')} style={styles.registroTexto}>
          <Text style={styles.registroLink}>¿No tenés cuenta? Regístrate</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.pie}>
        <Text style={styles.pieTexto}>
          Demo: comprador@test.com / 1234
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.amarillo },
  encabezado: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 30,
  },
  logo: { fontSize: 32, fontWeight: 'bold', color: colores.azulOscuro, lineHeight: 36 },
  subtitulo: { marginTop: 6, color: colores.azulOscuro, fontSize: 16, fontWeight: '600' },
  tarjeta: {
    backgroundColor: colores.blanco,
    borderRadius: 12,
    padding: 24,
    marginHorizontal: 20,
    marginTop: -30,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  titulo: { fontSize: 20, fontWeight: 'bold', color: colores.azulOscuro, marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 6,
    padding: 12,
    marginBottom: 14,
    color: colores.texto,
    fontSize: 14,
  },
  registroTexto: { alignItems: 'center', marginTop: 16 },
  registroLink: { color: colores.azul, fontWeight: '600', fontSize: 14 },
  pie: { marginTop: 20, alignItems: 'center' },
  pieTexto: { color: colores.textoSuave, fontSize: 12, textAlign: 'center' },
});
