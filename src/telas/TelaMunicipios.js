import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import Carregando from '../componentes/Carregando';
import CampoBusca from '../componentes/CampoBusca';
import { listarMunicipios } from '../servicos/ibge';
import { cores } from '../tema';

export default function TelaMunicipios({ route, navigation }) {
  const { uf } = route.params;
  const [municipios, setMunicipios] = useState([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    listarMunicipios(uf)
      .then(setMunicipios)
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, [uf]);

  if (carregando) return <Carregando texto="Carregando municípios..." />;
  if (erro) return <Text style={estilos.erro}>{erro}</Text>;

  const filtrados = municipios.filter((m) => m.nome.toLowerCase().includes(busca.toLowerCase()));

  return (
    <View style={estilos.tela}>
      <CampoBusca valor={busca} aoMudar={setBusca} placeholder="Buscar município" />
      <FlatList
        data={filtrados}
        keyExtractor={(item) => String(item.id)}
        // listas grandes (ex: MG tem 853 municípios), então renderizamos aos poucos
        initialNumToRender={20}
        renderItem={({ item }) => (
          <Pressable
            style={estilos.item}
            onPress={() => navigation.navigate('Detalhes', { id: item.id, nome: item.nome })}
          >
            <Text style={estilos.nome}>{item.nome}</Text>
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
  nome: { fontSize: 16, color: cores.texto },
  erro: { color: cores.erro, padding: 16 },
});
