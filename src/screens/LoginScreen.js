
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView
} from 'react-native';
import { iniciarSesion } from '../api';

export default function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleLogin = async () => {
    setError('');

    if (!email.trim() || !password) {
      setError('Completá correo y contraseña');
      return;
    }

    setCargando(true);
    try {
      const datos = await iniciarSesion(email.trim().toLowerCase(), password);
      const rol = String(datos.usuario?.rol || '').trim().toLowerCase();
      if (rol && rol !== 'repartidor') {
        setError('Esta cuenta no pertenece a un repartidor.');
        return;
      }
      onLogin(datos);
    } catch (e) {
      setError(e.message || 'No se pudo iniciar sesión.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.logo}>
          Envíos<Text style={styles.logoSpan}>Rep</Text>
        </Text>

        <Text style={styles.subtitle}>
          Gestión de Envíos
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>
          Iniciar Sesión
        </Text>

        {error !== '' && (
          <View style={styles.error}>
            <Text style={styles.errorText}>
              ⚠️ {error}
            </Text>
          </View>
        )}

        <TextInput
          style={styles.input}
          placeholder="Correo electrónico"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <TextInput
          style={styles.input}
          placeholder="Contraseña"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={[styles.btn, cargando && styles.btnDisabled]}
          onPress={handleLogin}
          disabled={cargando}
        >
          <Text style={styles.btnText}>
            {cargando ? 'Iniciando...' : 'Iniciar sesión'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.credenciales}>
          Repartidor: repartidor@test.com / 123456
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFE600'
  },

  scrollContent: {
    flexGrow: 1,
    padding: 20
  },

  header: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 40
  },

  logo: {
    fontSize: 32,
    fontWeight: '900',
    color: '#1a237e',
    lineHeight: 36
  },

  logoSpan: {
    color: '#3483FA'
  },

  subtitle: {
    marginTop: 6,
    color: '#1a237e',
    fontWeight: '600',
    fontSize: 16
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    marginHorizontal: 20,
    marginTop: -30
  },

  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a237e',
    marginBottom: 20
  },

  error: {
    backgroundColor: '#fdedec',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderColor: '#f5b7b1',
    borderWidth: 1
  },

  errorText: {
    color: '#d63031',
    fontSize: 13
  },

  input: {
    borderWidth: 1,
    borderColor: '#dfe6e9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 14,
    fontSize: 14,
    color: '#2d3436'
  },

  btn: {
    backgroundColor: '#3483FA',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 10
  },

  btnDisabled: {
    opacity: 0.6
  },

  btnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15
  },

  credenciales: {
    marginTop: 16,
    fontSize: 12,
    color: '#636e72',
    textAlign: 'center'
  }
});

