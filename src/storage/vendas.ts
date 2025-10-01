import AsyncStorage from '@react-native-async-storage/async-storage';
import { Venda } from '../types/venda';

const CHAVE_VENDAS = '@lessapp_vendas';

// Salvar nova venda
export const salvarVenda = async (venda: Venda) => {
  try {
    const vendas = await listarVendas();
    vendas.push(venda);
    await AsyncStorage.setItem(CHAVE_VENDAS, JSON.stringify(vendas));
  } catch (e) {
    console.error('Erro ao salvar venda', e);
  }
};

// Listar todas as vendas
export const listarVendas = async (): Promise<Venda[]> => {
  try {
    const json = await AsyncStorage.getItem(CHAVE_VENDAS);
    return json ? JSON.parse(json) : [];
  } catch (e) {
    console.error('Erro ao listar vendas', e);
    return [];
  }
};

// Editar uma venda existente pelo id
export const editarVenda = async (vendaAtualizada: Venda) => {
  try {
    const vendas = await listarVendas();
    const index = vendas.findIndex(v => v.id === vendaAtualizada.id);
    if (index !== -1) {
      vendas[index] = vendaAtualizada;
      await AsyncStorage.setItem(CHAVE_VENDAS, JSON.stringify(vendas));
    }
  } catch (e) {
    console.error('Erro ao editar venda', e);
  }
};

// Excluir venda pelo id
export const excluirVenda = async (id: string) => {
  try {
    const vendas = await listarVendas();
    const novasVendas = vendas.filter(v => v.id !== id);
    await AsyncStorage.setItem(CHAVE_VENDAS, JSON.stringify(novasVendas));
  } catch (e) {
    console.error('Erro ao excluir venda', e);
  }
};

// Limpar todas as vendas (opcional)
export const limparVendas = async () => {
  try {
    await AsyncStorage.removeItem(CHAVE_VENDAS);
  } catch (e) {
    console.error('Erro ao limpar vendas', e);
  }
};