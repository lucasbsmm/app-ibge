import { StyleSheet, TextInput } from 'react-native';
import { cores } from '../tema';

export default function CampoBusca({ valor, aoMudar, placeholder }) {
  return (
    <TextInput
      style={estilos.campo}
      value={valor}
      onChangeText={aoMudar}
      placeholder={placeholder}
      placeholderTextColor={cores.textoClaro}
      autoCorrect={false}
    />
  );
}

const estilos = StyleSheet.create({
  campo: {
    backgroundColor: cores.branco,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    margin: 12,
    color: cores.texto,
  },
});
