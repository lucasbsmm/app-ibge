import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { cores } from '../tema';

export default function Carregando({ texto = 'Carregando...' }) {
  return (
    <View style={estilos.container}>
      <ActivityIndicator size="large" color={cores.primaria} />
      <Text style={estilos.texto}>{texto}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  texto: { marginTop: 12, color: cores.textoClaro },
});
