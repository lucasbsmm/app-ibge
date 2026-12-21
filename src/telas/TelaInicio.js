import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Location from 'expo-location';

import Botao from '../componentes/Botao';
import DadosMunicipio from '../componentes/DadosMunicipio';
import { buscarMunicipio, buscarEducacao, extrairInfo } from '../servicos/ibge';
import { descobrirMunicipio } from '../servicos/localizacao';
import { salvarLocalizacao } from '../servicos/backend';
import { cores } from '../tema';

export default function TelaInicio({ navigation }) {
  const [permitido, setPermitido] = useState(null); // null = ainda não perguntou
  const [coordenadas, setCoordenadas] = useState(null);
  const [municipio, setMunicipio] = useState(null);
  const [educacao, setEducacao] = useState(null);
  const [buscando, setBuscando] = useState(false);
  const [salvando, setSalvando] = useState(false);

  // Pede permissão e começa a acompanhar a posição do aparelho
  useEffect(() => {
    let ativo = true;
    let assinatura = null;

    async function iniciarRastreamento() {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (!ativo) return;

      if (status !== 'granted') {
        setPermitido(false);
        return;
      }
      setPermitido(true);

      assinatura = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, distanceInterval: 50, timeInterval: 10000 },
        (posicao) => setCoordenadas(posicao.coords)
      );
      // se a tela foi fechada enquanto esperava, já cancela
      if (!ativo) assinatura.remove();
    }

    iniciarRastreamento();

    // limpeza ao sair da tela
    return () => {
      ativo = false;
      if (assinatura) assinatura.remove();
    };
  }, []);

  async function identificarMunicipio() {
    if (!coordenadas) return;
    setBuscando(true);
    setMunicipio(null);
    setEducacao(null);

    try {
      const encontrado = await descobrirMunicipio(coordenadas.latitude, coordenadas.longitude);
      if (!encontrado) {
        Alert.alert('Município não encontrado', 'Não consegui identificar o município pela sua localização. Você pode procurar manualmente em "Explorar estados".');
        return;
      }

      // os dois dados são independentes, então buscamos juntos.
      // Se os dados de educação falharem, o app continua funcionando sem eles.
      const [detalhes, dadosEducacao] = await Promise.all([
        buscarMunicipio(encontrado.id),
        buscarEducacao(encontrado.id).catch(() => null),
      ]);
      setMunicipio(detalhes);
      setEducacao(dadosEducacao);
    } catch (erro) {
      Alert.alert('Erro', erro.message);
    } finally {
      setBuscando(false);
    }
  }

  async function salvarNoHistorico() {
    const info = extrairInfo(municipio);
    setSalvando(true);
    try {
      await salvarLocalizacao({
        latitude: coordenadas.latitude,
        longitude: coordenadas.longitude,
        municipioId: municipio.id,
        municipioNome: municipio.nome,
        uf: info.uf,
        regiao: info.regiao,
        taxaAlfabetizacao: educacao ? educacao.total : null,
        taxaHomens: educacao && educacao.homens !== undefined ? educacao.homens : null,
        taxaMulheres: educacao && educacao.mulheres !== undefined ? educacao.mulheres : null,
        anoReferencia: educacao ? educacao.ano : null,
      });
      Alert.alert('Pronto', 'Localização salva no histórico.');
    } catch (erro) {
      Alert.alert('Erro', erro.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <ScrollView style={estilos.tela} contentContainerStyle={estilos.conteudo}>
      <View style={estilos.caixa}>
        <Text style={estilos.titulo}>Sua localização</Text>
        {permitido === false && (
          <Text style={estilos.erro}>Permissão de localização negada. Ative nas configurações do aparelho.</Text>
        )}
        {permitido && !coordenadas && <Text style={estilos.info}>Obtendo posição...</Text>}
        {coordenadas && (
          <>
            <Text style={estilos.info}>Latitude: {coordenadas.latitude.toFixed(5)}</Text>
            <Text style={estilos.info}>Longitude: {coordenadas.longitude.toFixed(5)}</Text>
          </>
        )}
        <Botao
          titulo={buscando ? 'Buscando...' : 'Identificar meu município'}
          aoPressionar={identificarMunicipio}
          desabilitado={!coordenadas || buscando}
        />
      </View>

      {municipio && (
        <>
          <DadosMunicipio municipio={municipio} educacao={educacao} />
          <Botao
            titulo={salvando ? 'Salvando...' : 'Salvar no histórico'}
            aoPressionar={salvarNoHistorico}
            desabilitado={salvando}
          />
        </>
      )}

      <View style={estilos.rodape}>
        <Botao titulo="Explorar estados" aoPressionar={() => navigation.navigate('Estados')} secundario />
        <Botao titulo="Ver histórico" aoPressionar={() => navigation.navigate('Historico')} secundario />
      </View>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: 16 },
  caixa: {
    backgroundColor: cores.suave,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: 16,
  },
  titulo: { fontSize: 18, fontWeight: 'bold', color: cores.texto, marginBottom: 6 },
  info: { color: cores.texto, marginTop: 2 },
  erro: { color: cores.erro },
  rodape: { marginTop: 20 },
});
