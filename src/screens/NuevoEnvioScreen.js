import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, ActivityIndicator, Alert, TouchableOpacity, Platform, KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiService } from '../services/api';
import { colores, COLORES_ESTADO } from '../theme';
import Boton from '../components/Boton';
import Input from '../components/Input';
import { StatusBar } from 'expo-status-bar';

export default function NuevoEnvioScreen({ route, navigation }) {
  const { productoSeleccionado } = route.params || {};

  const [cargando, setCargando] = useState(false);
  const [productosEnEnvio, setProductosEnEnvio] = useState(productoSeleccionado ? [productoSeleccionado] : []);

  const form = {
    compra_id: '',
    direccion_id: '',
    destinatario_nombre: '',
    destinatario_apellido: '',
    destinatario_dni: '',
    destinatario_telefono: '',
    destinatario_email: '',
    direccion_calle: '',
    direccion_numero: '',
    direccion_piso_depto: '',
    direccion_ciudad: '',
    direccion_provincia: '',
    direccion_codigo_postal: '',
    direccion_referencias: '',
    fecha_estimada_entrega: '',
  };

  const [valores, setValores] = useState(form);

  useEffect(() => {
    if (productoSeleccionado && productosEnEnvio.length === 0) {
      setProductosEnEnvio([productoSeleccionado]);
    }
  }, [productoSeleccionado]);

  function agregarProducto() {
    navigation.navigate('Productos');
  }

  function removerProducto(index) {
    setProductosEnEnvio((prev) => prev.filter((_, i) => i !== index));
  }

  async function registrarEnvio() {
    // Validar campos obligatorios
    const obligatorios = [
      ['compra_id', 'Compra ID'],
      ['direccion_id', 'Dirección ID'],
      ['destinatario_nombre', 'Nombre del destinatario'],
      ['destinatario_apellido', 'Apellido del destinatario'],
      ['destinatario_dni', 'DNI del destinatario'],
      ['destinatario_telefono', 'Teléfono'],
      ['destinatario_email', 'Email'],
      ['direccion_calle', 'Calle'],
      ['direccion_numero', 'Número'],
      ['direccion_ciudad', 'Ciudad'],
      ['direccion_provincia', 'Provincia'],
      ['direccion_codigo_postal', 'Código Postal'],
      ['fecha_estimada_entrega', 'Fecha estimada de entrega'],
    ];

    for (const [campo, label] of obligatorios) {
      if (!valores[campo] || String(valores[campo]).trim() === '') {
        Alert.alert('Atención', `Completá el campo: ${label}`);
        return;
      }
    }

    if (!productosEnEnvio || productosEnEnvio.length === 0) {
      Alert.alert('Atención', 'Agregá al menos un producto al envío');
      return;
    }

    const hoy = new Date().toISOString().split('T')[0];
    if (valores.fecha_estimada_entrega < hoy) {
      Alert.alert('Atención', 'La fecha estimada debe ser hoy o futura');
      return;
    }

    const datos = {
      compra_id: parseInt(valores.compra_id),
      direccion_id: parseInt(valores.direccion_id),
      destinatario_nombre: valores.destinatario_nombre.trim(),
      destinatario_apellido: valores.destinatario_apellido.trim(),
      destinatario_dni: valores.destinatario_dni.trim(),
      destinatario_telefono: valores.destinatario_telefono.trim(),
      destinatario_email: valores.destinatario_email.trim(),
      direccion_calle: valores.direccion_calle.trim(),
      direccion_numero: valores.direccion_numero.trim(),
      direccion_piso_depto: valores.direccion_piso_depto.trim(),
      direccion_ciudad: valores.direccion_ciudad.trim(),
      direccion_provincia: valores.direccion_provincia.trim(),
      direccion_codigo_postal: valores.direccion_codigo_postal.trim(),
      direccion_referencias: valores.direccion_referencias.trim(),
      fecha_estimada_entrega: valores.fecha_estimada_entrega,
      productos: productosEnEnvio.map((p) => ({
        producto_id: p.id,
        cantidad: p.cantidad || 1,
      })),
    };

    setCargando(true);
    try {
      const resultado = await apiService.crearEnvio(datos);
      Alert.alert(
        '¡Envío registrado!',
        `Código de seguimiento: ${resultado.codigo_seguimiento}`,
        [{ text: 'OK', onPress: () => navigation.navigate('MisEnvios') }]
      );
    } catch (error) {
      Alert.alert('Error', error.message || 'Error al registrar el envío');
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
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.volver} onPress={() => navigation.goBack()}>
            <Text style={styles.volverTexto}>← Volver</Text>
          </TouchableOpacity>
          <Text style={styles.titulo}>Nuevo Envío</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.formCard}>
            <Text style={styles.formTitulo}>Datos del Envío</Text>

            <Input label="Compra ID" placeholder="ID de tu compra" keyboardType="numeric" value={valores.compra_id} onChangeText={(t) => setValores({ ...valores, compra_id: t })} />
            <Input label="Dirección ID" placeholder="ID de dirección" keyboardType="numeric" value={valores.direccion_id} onChangeText={(t) => setValores({ ...valores, direccion_id: t })} />

            <Text style={styles.seccionTexto}>Destinatario</Text>
            <Input label="Nombre *" value={valores.destinatario_nombre} onChangeText={(t) => setValores({ ...valores, destinatario_nombre: t })} />
            <Input label="Apellido *" value={valores.destinatario_apellido} onChangeText={(t) => setValores({ ...valores, destinatario_apellido: t })} />
            <Input label="DNI *" keyboardType="numeric" maxLength={8} value={valores.destinatario_dni} onChangeText={(t) => setValores({ ...valores, destinatario_dni: t })} />
            <Input label="Teléfono *" keyboardType="phone-pad" value={valores.destinatario_telefono} onChangeText={(t) => setValores({ ...valores, destinatario_telefono: t })} />
            <Input label="Email *" keyboardType="email-address" autoCapitalize="none" value={valores.destinatario_email} onChangeText={(t) => setValores({ ...valores, destinatario_email: t })} />

            <Text style={styles.seccionTexto}>Dirección de Entrega</Text>
            <Input label="Calle *" value={valores.direccion_calle} onChangeText={(t) => setValores({ ...valores, direccion_calle: t })} />
            <Input label="Número *" value={valores.direccion_numero} onChangeText={(t) => setValores({ ...valores, direccion_numero: t })} />
            <Input label="Piso / Depto (opcional)" value={valores.direccion_piso_depto} onChangeText={(t) => setValores({ ...valores, direccion_piso_depto: t })} />
            <Input label="Ciudad *" value={valores.direccion_ciudad} onChangeText={(t) => setValores({ ...valores, direccion_ciudad: t })} />
            <Input label="Provincia *" value={valores.direccion_provincia} onChangeText={(t) => setValores({ ...valores, direccion_provincia: t })} />
            <Input label="Código Postal *" value={valores.direccion_codigo_postal} onChangeText={(t) => setValores({ ...valores, direccion_codigo_postal: t })} />
            <Input label="Referencias (opcional)" value={valores.direccion_referencias} onChangeText={(t) => setValores({ ...valores, direccion_referencias: t })} />

            <Input label="Fecha Estimada de Entrega *" placeholder="Seleccionar fecha" value={valores.fecha_estimada_entrega} onChangeText={(t) => setValores({ ...valores, fecha_estimada_entrega: t })} />

            <Text style={styles.seccionTexto}>Productos del Envío</Text>
            {productosEnEnvio.length === 0 ? (
              <View style={styles.vacioProductos}>
                <Text style={styles.vacioTexto}>No hay productos seleccionados</Text>
                <Boton titulo="Agregar Producto" onPress={agregarProducto} tipo="outline" />
              </View>
            ) : (
              <View style={styles.listaProductos}>
                {productosEnEnvio.map((p, index) => (
                  <View key={index} style={styles.productoEnvioRow}>
                    <View style={styles.productoEnvioInfo}>
                      <Text style={styles.productoEnvioNombre}>{p.titulo}</Text>
                      <Text style={styles.productoEnvioCant}>Cantidad: {p.cantidad || 1}</Text>
                    </View>
                    <TouchableOpacity style={styles.btnRemover} onPress={() => removerProducto(index)}>
                      <Text style={styles.btnRemoverTexto}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                <Boton titulo="Agregar Más Productos" onPress={agregarProducto} tipo="outline" />
              </View>
            )}
          </View>

          <View style={styles.acciones}>
            <Boton titulo="Cancelar" tipo="secundario" onPress={() => navigation.navigate('MisEnvios')} />
            <Boton titulo={cargando ? 'Registrando...' : 'Registrar Envío'} onPress={registrarEnvio} cargando={cargando} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  container: { flex: 1 },
  header: {
    backgroundColor: colores.blanco,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colores.borde,
  },
  volver: { alignSelf: 'flex-start' },
  volverTexto: { color: colores.azulOscuro, fontWeight: '600', fontSize: 15 },
  titulo: { fontSize: 18, fontWeight: 'bold', color: colores.azulOscuro },
  scrollContent: { paddingBottom: 40 },
  formCard: {
    backgroundColor: colores.blanco,
    borderRadius: 12,
    padding: 16,
    margin: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  formTitulo: { fontSize: 16, fontWeight: 'bold', color: colores.azulOscuro, marginBottom: 16 },
  seccionTexto: { fontSize: 13, fontWeight: '600', color: colores.textoSuave, marginTop: 16, marginBottom: 8 },
  vacioProductos: { alignItems: 'center', padding: 20, backgroundColor: colores.gris, borderRadius: 8, marginTop: 10 },
  vacioTexto: { color: colores.textoSuave, fontSize: 13, marginBottom: 10 },
  listaProductos: { marginTop: 10 },
  productoEnvioRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colores.blanco,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  productoEnvioInfo: { flex: 1 },
  productoEnvioNombre: { fontWeight: '600', color: colores.azulOscuro, fontSize: 14 },
  productoEnvioCant: { fontSize: 12, color: colores.textoSuave },
  btnRemover: { padding: 4 },
  btnRemoverTexto: { color: colores.rojo, fontSize: 20, fontWeight: 'bold' },
  acciones: {
    flexDirection: 'row',
    gap: 10,
    padding: 16,
    backgroundColor: colores.blanco,
    borderTopWidth: 1,
    borderTopColor: colores.borde,
  },
});
