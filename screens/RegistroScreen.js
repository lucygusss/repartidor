import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { apiService } from '../services/api';
import { guardarToken, guardarUsuario } from '../storage';
import { colores } from '../theme';
import Boton from '../components/Boton';
import Input from '../components/Input';
import { StatusBar } from 'expo-status-bar';

export default function RegistroScreen({ navigation }) {
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [dni, setDni] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [enviando, setEnviando] = useState(false);

  function validar() {
    if (!nombre.trim() || !apellido.trim() || !dni.trim() || !email.trim() || !password) {
      return 'Completá todos los campos obligatorios';
    }
    if (!/^\d{7,8}$/.test(dni.trim())) {
      return 'El DNI debe tener 7 u 8 números';
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return 'El email no es válido';
    }
    if (password.length < 4) {
      return 'La contraseña debe tener al menos 4 caracteres';
    }
    if (password !== password2) {
      return 'Las contraseñas no coinciden';
    }
    return '';
  }

  async function crearCuenta() {
    const problema = validar();
    if (problema) {
      Alert.alert('Atención', problema);
      return;
    }

    setEnviando(true);
    try {
      await apiService.registrar({
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        dni: dni.trim(),
        email: email.trim().toLowerCase(),
        telefono: telefono.trim() || null,
        password,
      });
      Alert.alert(
        'Cuenta creada',
        'Ya podés iniciar sesión.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      Alert.alert('Error', error.message || 'Error al registrar');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.pantalla}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="dark" />
      <View style={styles.encabezado}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.volverBtn}>
          <Text style={styles.volverTexto}>← Volver</Text>
        </TouchableOpacity>
        <Text style={styles.logo}>Creá tu cuenta</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.contenido}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.tarjeta}>
          <Text style={styles.titulo}>Registro</Text>

          <Input label="Nombre *" placeholder="Nombre" value={nombre} onChangeText={setNombre} />
          <Input label="Apellido *" placeholder="Apellido" value={apellido} onChangeText={setApellido} />
          <Input label="DNI * (sin puntos)" placeholder="30111222" keyboardType="number-pad" maxLength={8} value={dni} onChangeText={setDni} />
          <Input label="Email *" placeholder="correo@ejemplo.com" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />
          <Input label="Teléfono (opcional)" placeholder="Teléfono" keyboardType="phone-pad" value={telefono} onChangeText={setTelefono} />
          <Input label="Contraseña *" placeholder="••••••••" secureTextEntry value={password} onChangeText={setPassword} />
          <Input label="Repetir contraseña *" placeholder="••••••••" secureTextEntry value={password2} onChangeText={setPassword2} />

          <Boton
            titulo={enviando ? 'Creando...' : 'Registrarme'}
            onPress={crearCuenta}
            cargando={enviando}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.amarillo },
  encabezado: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 16,
  },
  volverBtn: { alignSelf: 'flex-start', marginBottom: 10 },
  volverTexto: { color: colores.azulOscuro, fontWeight: '600', fontSize: 14 },
  logo: { fontSize: 24, fontWeight: 'bold', color: colores.azulOscuro, textAlign: 'center', marginTop: 10 },
  contenido: { paddingHorizontal: 20, paddingBottom: 40 },
  tarjeta: {
    backgroundColor: colores.blanco,
    borderRadius: 12,
    padding: 24,
    marginTop: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  titulo: { fontSize: 20, fontWeight: 'bold', color: colores.azulOscuro, marginBottom: 20, textAlign: 'center' },
});
