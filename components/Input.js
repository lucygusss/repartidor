import { TextInput, View, Text, StyleSheet } from 'react-native';
import { colores } from '../theme';

export default function Input({ label, placeholder, value, onChangeText, secureTextEntry = false, keyboardType, error }) {
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={[styles.input, error && styles.inputError]}
        placeholder={placeholder}
        placeholderTextColor={colores.textoSuave}
        value={value || ''}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: colores.azulOscuro, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 6,
    padding: 12,
    fontSize: 14,
    color: colores.texto,
  },
  inputError: { borderColor: colores.rojo },
  error: { color: colores.rojo, fontSize: 12, marginTop: 4 },
});
