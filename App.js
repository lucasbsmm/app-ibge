import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

import TelaInicio from './src/telas/TelaInicio';
import TelaEstados from './src/telas/TelaEstados';
import TelaMunicipios from './src/telas/TelaMunicipios';
import TelaDetalhes from './src/telas/TelaDetalhes';
import TelaHistorico from './src/telas/TelaHistorico';
import { cores } from './src/tema';

const Pilha = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Pilha.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: cores.primaria },
          headerTintColor: cores.branco,
        }}
      >
        <Pilha.Screen name="Inicio" component={TelaInicio} options={{ title: 'Onde estou?' }} />
        <Pilha.Screen name="Estados" component={TelaEstados} options={{ title: 'Estados' }} />
        {/* o título dessas duas telas vem dos parâmetros da navegação */}
        <Pilha.Screen name="Municipios" component={TelaMunicipios} options={({ route }) => ({ title: route.params.nome })} />
        <Pilha.Screen name="Detalhes" component={TelaDetalhes} options={({ route }) => ({ title: route.params.nome })} />
        <Pilha.Screen name="Historico" component={TelaHistorico} options={{ title: 'Histórico' }} />
      </Pilha.Navigator>
    </NavigationContainer>
  );
}
