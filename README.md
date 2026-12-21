# App IBGE - Educação perto de você

Aplicativo mobile em React Native (Expo) que identifica o município onde o usuário está e mostra os dados de alfabetização do Censo 2022 (IBGE) daquele município, comparando com a média do Brasil. O histórico das consultas é guardado em um backend próprio.

O backend fica em outro repositório: `backend-ibge` (https://github.com/lucasbsmm/backend-ibge).

## API escolhida e justificativa

**API principal: Agregados do IBGE (v3), tabela 9543.** Essa API entrega os dados das pesquisas e censos do IBGE (cada tabela do SIDRA é um agregado). A tabela 9543 traz a taxa de alfabetização das pessoas de 15 anos ou mais, do Censo Demográfico 2022, com recorte até o nível de município e também por sexo.

**API de apoio: Localidades (v1).** Usada para listar estados e municípios e para ligar as coordenadas do aparelho ao código IBGE do município, que é o que a API de Agregados precisa para buscar os dados.

**Por que essa escolha?**

- Educação é um tema relevante e fácil de entender: a taxa de alfabetização mostra bem as diferenças entre cidades e regiões do país.
- Os dados chegam até o município, o que combina com o uso de geolocalização: o usuário vê a situação da cidade onde está.
- São APIs públicas, sem chave de acesso, estáveis e bem documentadas.
- Dá para comparar o município com a média nacional (consultada na mesma tabela) e mostrar a diferença entre homens e mulheres.

## Funcionalidades

| Tela | O que faz |
|------|-----------|
| Início | Rastreia a localização, identifica o município, mostra os dados de alfabetização e permite salvar no histórico |
| Estados | Lista os estados com busca |
| Municípios | Lista os municípios do estado escolhido, com busca |
| Detalhes | Dados territoriais e de alfabetização do município escolhido |
| Histórico | Mostra o que foi salvo no backend (GET) |

## Estrutura

```
app-ibge/
  App.js                   Navegação entre as telas (React Navigation)
  app.json
  package.json
  src/
    componentes/           Botao, CampoBusca, Carregando, DadosMunicipio
    servicos/              ibge.js, localizacao.js, backend.js
    telas/                 Inicio, Estados, Municipios, Detalhes, Historico
    config.js              URLs das APIs
    tema.js                Cores (branco e vermelho)
    utilitarios.js         Formatação de percentuais
```

- `servicos/ibge.js`: chamadas HTTP para as APIs do IBGE (Localidades e Agregados).
- `servicos/localizacao.js`: converte as coordenadas em município.
- `servicos/backend.js`: chamadas para o backend (POST e GET).

## Como rodar localmente

Requisitos: Node.js 18 ou mais novo e o app Expo Go no celular (ou um emulador).

1. Suba o backend primeiro, seguindo o README do repositório `backend-ibge`.
2. Clone este repositório e instale as dependências:

```bash
npm install
```

3. Abra `src/config.js` e troque `BACKEND_URL` pelo IP do computador que está rodando o backend (celular e computador na mesma rede Wi-Fi). No emulador Android use `http://10.0.2.2:3000`.
4. Rode o projeto:

```bash
npx expo start
```

5. Escaneie o QR code com o Expo Go. Se não conectar, tente `npx expo start --tunnel`.

## Observações

- A identificação do município usa a geocodificação reversa do `expo-location` e compara o nome com a lista do IBGE (ignorando acentos). Se não encontrar, o usuário pode procurar manualmente em "Explorar estados".
- A taxa de analfabetismo mostrada é calculada como 100% menos a taxa de alfabetização.
- Se o município não tiver dado de alfabetização, o app continua funcionando e avisa que o dado está indisponível.
