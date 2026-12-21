import * as Location from 'expo-location';
import { listarEstados, listarMunicipios } from './ibge';

// Tira acentos e deixa minúsculo para comparar nomes sem erro
function normalizar(texto) {
  return (texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

// Converte as coordenadas em endereço (geocodificação reversa) e procura
// o município correspondente na lista do IBGE. Retorna null se não achar.
export async function descobrirMunicipio(latitude, longitude) {
  const [endereco] = await Location.reverseGeocodeAsync({ latitude, longitude });
  if (!endereco) return null;

  const estados = await listarEstados();
  const regiao = normalizar(endereco.region);
  const estado = estados.find(
    (e) => normalizar(e.nome) === regiao || normalizar(e.sigla) === regiao
  );
  if (!estado) return null;

  const municipios = await listarMunicipios(estado.sigla);
  // dependendo do aparelho o nome do município vem em city ou em subregion
  const candidatos = [endereco.city, endereco.subregion].map(normalizar).filter(Boolean);

  return municipios.find((m) => candidatos.includes(normalizar(m.nome))) || null;
}
