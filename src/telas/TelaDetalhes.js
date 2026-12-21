import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import Carregando from '../componentes/Carregando';
import DadosMunicipio from '../componentes/DadosMunicipio';
import { buscarMunicipio, buscarEducacao } from '../servicos/ibge';
import { cores } from '../tema';

export default function TelaDetalhes({ route }) {
  const { id } = route.params;
  const [municipio, setMunicipio] = useState(null);
  const [educacao, setEducacao] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    async function carregar() {
      try {
        const [detalhes, dadosEducacao] = await Promise.all([
          buscarMunicipio(id),
          buscarEducacao(id).catch(() => null), // os dados de educação são opcionais
        ]);
        setMunicipio(detalhes);
        setEducacao(dadosEducacao);
      } catch (e) {
        setErro(e.message);
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, [id]);

  if (carregando) return <Carregando texto="Carregando dados..." />;
  if (erro) return <Text style={estilos.erro}>{erro}</Text>;

  return (
    <ScrollView style={estilos.tela} contentContainerStyle={estilos.conteudo}>
      <DadosMunicipio municipio={municipio} educacao={educacao} />
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: 16 },
  erro: { color: cores.erro, padding: 16 },
});
