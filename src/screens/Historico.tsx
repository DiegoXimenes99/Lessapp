import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Button, Alert, StyleSheet } from 'react-native';
import { listarVendas, excluirVenda } from '../storage/vendas';
import { Venda } from '../types/venda';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from './rotas';

type Props = NativeStackScreenProps<RootStackParamList, 'Historico'>;

export default function Historico({ navigation }: Props) {
  const [vendas, setVendas] = useState<Venda[]>([]);

  const carregarVendas = async () => {
    const lista = await listarVendas();
    setVendas(lista);
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', carregarVendas);
    return unsubscribe;
  }, [navigation]);

  const confirmarExcluir = (id: string) => {
    Alert.alert(
      'Excluir venda',
      'Tem certeza que deseja excluir esta venda?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            await excluirVenda(id);
            carregarVendas();
          },
        },
      ]
    );
  };

  const formatarMoeda = (valor: number) => {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const renderItem = ({ item }: { item: Venda }) => (
    <View style={styles.card}>
      <Text style={styles.text}>{item.item}</Text>
      <Text style={styles.text}>
        {item.quantidade} x {formatarMoeda(item.valor)}
      </Text>
      <Text style={styles.text}>{new Date(item.data).toLocaleDateString()}</Text>
      <View style={styles.botoes}>
        <Button
          title="Editar"
          onPress={() => navigation.navigate('Registrar', { venda: item })}
        />
        <Button
          title="Excluir"
          color="red"
          onPress={() => confirmarExcluir(item.id)}
        />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {vendas.length === 0 ? (
        <Text style={styles.text}>Nenhuma venda registrada.</Text>
      ) : (
        <FlatList
          data={vendas}
          keyExtractor={item => item.id}
          renderItem={renderItem}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  card: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
  },
  text: { fontSize: 16, marginBottom: 5 },
  botoes: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
});
