import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Dashboard from './Dashboard';
import Historico from './Historico';
import Registrar from './Registrar';
import Itens from './Itens';
import { Venda } from '../types/venda';

// 🔒 Tipagem segura das rotas
export type RootStackParamList = {
  Dashboard: undefined;
  Historico: undefined;
  Registrar: { venda?: Venda }; // Permite abrir o Registrar com ou sem uma venda para edição
  Itens: undefined;
};

// 🚀 Criação da stack
const Stack = createNativeStackNavigator<RootStackParamList>();

export default function Rotas() {
  return (
    <Stack.Navigator initialRouteName="Dashboard">
      <Stack.Screen
        name="Dashboard"
        component={Dashboard}
        options={{ title: 'Dashboard' }}
      />
      <Stack.Screen
        name="Historico"
        component={Historico}
        options={{ title: 'Histórico de Vendas' }}
      />
      <Stack.Screen
        name="Registrar"
        component={Registrar}
        options={{ title: 'Registrar Venda' }}
      />
      <Stack.Screen
        name="Itens"
        component={Itens}
        options={{ title: 'Itens da Loja' }}
      />
    </Stack.Navigator>
  );
}
