import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { colores } from '../theme';

export default function Boton({ titulo, onPress, tipo = 'principal', cargando = false, estilo }) {
  return (
    <TouchableOpacity
      style={[styles.boton, styles[tipo], estilo && styles[estilo]]}
      onPress={cargando ? undefined : onPress}
      disabled={cargando}
      activeOpacity={0.7}
    >
      {cargando ? (
        <Text style={[styles.texto, tipo === 'secundario' && styles.textoSecundario]}>Cargando...</Text>
      ) : (
        <Text style={[styles.texto, tipo === 'secundario' && styles.textoSecundario]}>{titulo}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  boton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  principal: { backgroundColor: colores.azul },
  secundario: { backgroundColor: colores.blanco, borderWidth: 1, borderColor: colores.azul },
  peligro: { backgroundColor: colores.rojo },
  exito: { backgroundColor: colores.verde },
  texto: { color: colores.blanco, fontWeight: 'bold', fontSize: 15 },
  textoSecundario: { color: colores.azul },
});
