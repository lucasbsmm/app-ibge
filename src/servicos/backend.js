import { BACKEND_URL } from '../config';

// Envia a localização + dados do município para o backend guardar
export async function salvarLocalizacao(dados) {
  const resposta = await fetch(`${BACKEND_URL}/localizacoes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados),
  });
  if (!resposta.ok) {
    throw new Error('Não foi possível salvar no servidor');
  }
  return resposta.json();
}

// Busca o histórico salvo
export async function listarLocalizacoes() {
  const resposta = await fetch(`${BACKEND_URL}/localizacoes`);
  if (!resposta.ok) {
    throw new Error('Não foi possível carregar o histórico');
  }
  return resposta.json();
}
