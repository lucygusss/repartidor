import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export async function guardarToken(token) {
  if (Platform.OS === 'web') {
    localStorage.setItem('token', token);
  } else {
    await SecureStore.setItemAsync('token', token);
  }
}

export async function obtenerToken() {
  if (Platform.OS === 'web') {
    return localStorage.getItem('token');
  }
  return await SecureStore.getItemAsync('token');
}

export async function borrarToken() {
  if (Platform.OS === 'web') {
    localStorage.removeItem('token');
  } else {
    await SecureStore.deleteItemAsync('token');
  }
}

export async function guardarUsuario(usuario) {
  if (Platform.OS === 'web') {
    localStorage.setItem('usuario', JSON.stringify(usuario));
  } else {
    await SecureStore.setItemAsync('usuario', JSON.stringify(usuario));
  }
}

export async function obtenerUsuario() {
  if (Platform.OS === 'web') {
    const u = localStorage.getItem('usuario');
    return u ? JSON.parse(u) : null;
  }
  const u = await SecureStore.getItemAsync('usuario');
  return u ? JSON.parse(u) : null;
}

export async function borrarUsuario() {
  if (Platform.OS === 'web') {
    localStorage.removeItem('usuario');
  } else {
    await SecureStore.deleteItemAsync('usuario');
  }
}
