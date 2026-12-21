import { IBGE_URL } from '../config';

// Faz o GET e já converte para JSON, lançando erro se der algo errado
async function buscarJson(url) {
  const resposta = await fetch(url);
  if (!resposta.ok) {
    throw new Error(`Erro ${resposta.status} ao consultar o IBGE`);
  }
  return resposta.json();
}

// ---------- API de Localidades (usada para achar o município) ----------

export function listarEstados() {
  return buscarJson(`${IBGE_URL}/v1/localidades/estados?orderBy=nome`);
}

export function listarMunicipios(uf) {
  return buscarJson(`${IBGE_URL}/v1/localidades/estados/${uf}/municipios?orderBy=nome`);
}

export function buscarMunicipio(id) {
  return buscarJson(`${IBGE_URL}/v1/localidades/municipios/${id}`);
}

// Pega do objeto do município as informações que vamos mostrar na tela
export function extrairInfo(municipio) {
  const uf = municipio?.microrregiao?.mesorregiao?.UF;
  return {
    uf: uf?.sigla ?? '-',
    estado: uf?.nome ?? '-',
    regiao: uf?.regiao?.nome ?? '-',
    mesorregiao: municipio?.microrregiao?.mesorregiao?.nome ?? '-',
    microrregiao: municipio?.microrregiao?.nome ?? '-',
  };
}

// ---------- API de Agregados (dados de educação) ----------

// Tabela 9543 do SIDRA: taxa de alfabetização das pessoas de 15 anos ou mais (Censo 2022)
const TABELA_ALFABETIZACAO = 9543;
const VARIAVEL_TAXA = 2513;
const PERIODO = 2022;

// Códigos das categorias da classificação "Sexo" (id 2) dessa tabela
const CATEGORIAS_SEXO = { 6794: 'total', 4: 'homens', 5: 'mulheres' };

// Faz a consulta para uma localidade (ex: "N6[2609600]" para município ou "BR" para o país).
// A resposta do IBGE é bem aninhada, então percorremos os resultados e montamos
// um objeto simples: { ano, total, homens, mulheres }
async function consultarAlfabetizacao(localidade) {
  const classificacao = '2[6794,4,5]|86[95251]|287[100362]'; // sexo | cor ou raça (total) | idade (total)
  const url = encodeURI(
    `${IBGE_URL}/v3/agregados/${TABELA_ALFABETIZACAO}/periodos/${PERIODO}/variaveis/${VARIAVEL_TAXA}` +
      `?localidades=${localidade}&classificacao=${classificacao}`
  );
  const dados = await buscarJson(url);
  const resultados = dados?.[0]?.resultados ?? [];

  const taxas = {};
  let ano = String(PERIODO);

  for (const resultado of resultados) {
    const sexo = resultado.classificacoes?.find((c) => String(c.id) === '2');
    const idCategoria = sexo ? Object.keys(sexo.categoria)[0] : null;
    const chave = CATEGORIAS_SEXO[idCategoria];
    const serie = resultado.series?.[0]?.serie;
    if (!chave || !serie) continue;

    ano = Object.keys(serie)[0];
    const valor = parseFloat(serie[ano]); // o IBGE manda como texto (ou "-" quando não tem dado)
    if (!Number.isNaN(valor)) taxas[chave] = valor;
  }

  if (taxas.total === undefined) return null;
  return { ano, ...taxas };
}

// A média do Brasil não muda, então guardamos depois da primeira consulta
let cacheBrasil = null;
async function buscarAlfabetizacaoBrasil() {
  if (!cacheBrasil) {
    cacheBrasil = await consultarAlfabetizacao('BR');
  }
  return cacheBrasil;
}

// Dados de alfabetização do município + taxa média do Brasil para comparar.
// Retorna null se o município não tiver dado.
export async function buscarEducacao(idMunicipio) {
  const [municipio, brasil] = await Promise.all([
    consultarAlfabetizacao(`N6[${idMunicipio}]`),
    buscarAlfabetizacaoBrasil().catch(() => null), // se falhar, só não mostra a comparação
  ]);
  if (!municipio) return null;
  return { ...municipio, brasil: brasil ? brasil.total : null };
}
