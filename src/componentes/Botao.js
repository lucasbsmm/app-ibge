import { Pressable, StyleSheet, Text } from 'react-native';
import { cores } from '../tema';

// secundario = botão só com borda
export default function Botao({ titulo, aoPressionar, desabilitado, secundario }) {
  return (
    <Pressable
      onPress={aoPressionar}
      disabled={desabilitado}
      style={[estilos.botao, secundario && estilos.secundario, desabilitado && estilos.desabilitado]}
    >
      <Text style={[estilos.titulo, secundario && estilos.tituloSecundario]}>{titulo}</Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  botao: {
    backgroundColor: cores.primaria,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 1,
    borderColor: cores.primaria,
  },
  secundario: { backgroundColor: cores.branco },
  desabilitado: { opacity: 0.5 },
  titulo: { color: cores.branco, fontWeight: '600', fontSize: 15 },
  tituloSecundario: { color: cores.primaria },
});
