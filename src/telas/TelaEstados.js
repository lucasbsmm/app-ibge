import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import Carregando from '../componentes/Carregando';
import CampoBusca from '../componentes/CampoBusca';
import { listarEstados } from '../servicos/ibge';
import { cores } from '../tema';

export default function TelaEstados({ navigation }) {
  const [estados, setEstados] = useState([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    listarEstados()
      .then(setEstados)
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, []);

  if (carregando) return <Carregando texto="Carregando estados..." />;
  if (erro) return <Text style={estilos.erro}>{erro}</Text>;

  const filtrados = estados.filter((e) => e.nome.toLowerCase().includes(busca.toLowerCase()));

  return (
    <View style={estilos.tela}>
      <CampoBusca valor={busca} aoMudar={setBusca} placeholder="Buscar estado" />
      <FlatList
        data={filtrados}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <Pressable
            style={estilos.item}
            onPress={() => navigation.navigate('Municipios', { uf: item.sigla, nome: item.nome })}
          >
            <Text style={estilos.nome}>{item.nome}</Text>
            <Text style={estilos.detalhe}>{item.sigla} - {item.regiao.nome}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  item: {
    backgroundColor: cores.branco,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: cores.borda,
  },
  nome: { fontSize: 16, color: cores.texto, fontWeight: '500' },
  detalhe: { color: cores.textoClaro, marginTop: 2 },
  erro: { color: cores.erro, padding: 16 },
});
