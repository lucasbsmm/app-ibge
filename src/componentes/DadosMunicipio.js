import { StyleSheet, Text, View } from 'react-native';
import { extrairInfo } from '../servicos/ibge';
import { formatarPercentual } from '../utilitarios';
import { cores } from '../tema';

// Linha "rótulo: valor" usada dentro do cartão
function Linha({ rotulo, valor }) {
  return (
    <View style={estilos.linha}>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      <Text style={estilos.valor}>{valor}</Text>
    </View>
  );
}

// Texto comparando a taxa do município com a média do Brasil
function comparar(total, brasil) {
  if (brasil === null || brasil === undefined) return null;
  const diferenca = total - brasil;
  if (Math.abs(diferenca) < 0.005) return 'Igual à média do Brasil';
  const pontos = Math.abs(diferenca).toFixed(2).replace('.', ',');
  return `${pontos} p.p. ${diferenca > 0 ? 'acima' : 'abaixo'} da média do Brasil`;
}

// Bloco com os dados de educação (alfabetização)
function Alfabetizacao({ educacao }) {
  const analfabetismo = 100 - educacao.total;
  const comparacao = comparar(educacao.total, educacao.brasil);

  return (
    <View>
      <Text style={estilos.destaque}>{formatarPercentual(educacao.total)}</Text>
      <Text style={estilos.legenda}>Taxa de alfabetização - Censo {educacao.ano}</Text>

      {/* barra de progresso proporcional à taxa */}
      <View style={estilos.barra}>
        <View style={[estilos.barraPreenchida, { width: `${Math.min(educacao.total, 100)}%` }]} />
      </View>
      {comparacao && <Text style={estilos.comparacao}>{comparacao}</Text>}

      <Linha rotulo="Homens" valor={formatarPercentual(educacao.homens)} />
      <Linha rotulo="Mulheres" valor={formatarPercentual(educacao.mulheres)} />
      <Linha rotulo="Taxa de analfabetismo" valor={formatarPercentual(analfabetismo)} />
      <Linha rotulo="Média do Brasil" valor={formatarPercentual(educacao.brasil)} />
    </View>
  );
}

// Cartão com os dados do município (usado na tela inicial e nos detalhes)
export default function DadosMunicipio({ municipio, educacao }) {
  const info = extrairInfo(municipio);

  return (
    <View style={estilos.cartao}>
      <Text style={estilos.nome}>{municipio.nome} - {info.uf}</Text>
      <Linha rotulo="Código IBGE" valor={municipio.id} />
      <Linha rotulo="Estado" valor={info.estado} />
      <Linha rotulo="Região" valor={info.regiao} />
      <Linha rotulo="Microrregião" valor={info.microrregiao} />

      <Text style={estilos.secao}>Educação (15 anos ou mais)</Text>
      {educacao ? (
        <Alfabetizacao educacao={educacao} />
      ) : (
        <Text style={estilos.indisponivel}>Dados de alfabetização indisponíveis para este município.</Text>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: {
    backgroundColor: cores.suave,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: 16,
    marginTop: 12,
  },
  nome: { fontSize: 20, fontWeight: 'bold', color: cores.primaria, marginBottom: 8 },
  secao: {
    fontSize: 16,
    fontWeight: 'bold',
    color: cores.primaria,
    marginTop: 16,
    marginBottom: 6,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
  },
  linha: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  rotulo: { color: cores.textoClaro },
  valor: { color: cores.texto, fontWeight: '500', flexShrink: 1, textAlign: 'right', marginLeft: 12 },
  destaque: { fontSize: 34, fontWeight: 'bold', color: cores.primaria },
  legenda: { color: cores.textoClaro, marginBottom: 8 },
  barra: { height: 10, borderRadius: 5, backgroundColor: cores.borda, overflow: 'hidden' },
  barraPreenchida: { height: 10, backgroundColor: cores.primaria },
  comparacao: { color: cores.texto, marginTop: 6, marginBottom: 6, fontWeight: '500' },
  indisponivel: { color: cores.textoClaro },
});
