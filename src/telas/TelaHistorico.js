import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import Carregando from '../componentes/Carregando';
import { listarLocalizacoes } from '../servicos/backend';
import { formatarPercentual } from '../utilitarios';
import { cores } from '../tema';

export default function TelaHistorico() {
  const [registros, setRegistros] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState(null);

  async function carregar() {
    try {
      setErro(null);
      setRegistros(await listarLocalizacoes());
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }

  // recarrega sempre que a tela ganha foco (ex: volta da tela inicial)
  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [])
  );

  if (carregando) return <Carregando texto="Carregando histórico..." />;

  return (
    <View style={estilos.tela}>
      {erro && <Text style={estilos.erro}>{erro}</Text>}
      <FlatList
        data={registros}
        keyExtractor={(item) => String(item.id)}
        refreshing={atualizando}
        onRefresh={() => {
          setAtualizando(true);
          carregar();
        }}
        ListEmptyComponent={!erro && <Text style={estilos.vazio}>Nenhuma localização salva ainda.</Text>}
        renderItem={({ item }) => (
          <View style={estilos.item}>
            <Text style={estilos.nome}>{item.municipioNome} - {item.uf}</Text>
            <Text style={estilos.detalhe}>
              {item.latitude.toFixed(5)}, {item.longitude.toFixed(5)}
            </Text>
            <Text style={estilos.detalhe}>
              {item.taxaAlfabetizacao !== null
                ? `Alfabetização (${item.anoReferencia}): ${formatarPercentual(item.taxaAlfabetizacao)}`
                : 'Alfabetização indisponível'}
            </Text>
            <Text style={estilos.data}>{new Date(item.criadoEm).toLocaleString('pt-BR')}</Text>
          </View>
        )}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  item: {
    backgroundColor: cores.suave,
    margin: 12,
    marginBottom: 0,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  nome: { fontSize: 16, fontWeight: 'bold', color: cores.primaria },
  detalhe: { color: cores.texto, marginTop: 3 },
  data: { color: cores.textoClaro, marginTop: 6, fontSize: 12 },
  vazio: { textAlign: 'center', color: cores.textoClaro, marginTop: 32 },
  erro: { color: cores.erro, padding: 16 },
});
