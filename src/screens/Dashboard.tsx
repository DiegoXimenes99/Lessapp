import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import { listarVendas } from '../storage/vendas';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from './rotas';
import { Venda } from '../types/venda';
import { listarCustos, salvarCusto } from '../storage/custos';

type Props = NativeStackScreenProps<RootStackParamList, 'Dashboard'>;

const screenWidth = Dimensions.get('window').width - 40;

export default function Dashboard({ navigation }: Props) {
  const [vendas, setVendas] = useState<Venda[]>([]);
  const [totalMesAtual, setTotalMesAtual] = useState(0);

  // Carregar vendas
  useEffect(() => {
    const carregar = async () => {
      const lista = await listarVendas();
      setVendas(lista);

      // Total apenas do mês atual
      const hoje = new Date();
      const somaMesAtual = lista
        .filter(v => {
          const data = new Date(v.data);
          return data.getMonth() === hoje.getMonth() && data.getFullYear() === hoje.getFullYear();
        })
        .reduce((acc, v) => acc + v.valor * v.quantidade, 0);

      setTotalMesAtual(somaMesAtual);
    };

    const unsubscribe = navigation.addListener('focus', carregar);
    return unsubscribe;
  }, [navigation]);

  // Agrupar vendas por dia para o gráfico
  const vendasPorDia: { [key: string]: number } = {};
  vendas
    .filter(v => {
      const data = new Date(v.data);
      const hoje = new Date();
      return data.getMonth() === hoje.getMonth() && data.getFullYear() === hoje.getFullYear();
    })
    .forEach(v => {
      const dia = new Date(v.data).toLocaleDateString();
      vendasPorDia[dia] = (vendasPorDia[dia] || 0) + v.valor * v.quantidade;
    });

  const labels = Object.keys(vendasPorDia);
  const data = Object.values(vendasPorDia);

  // Agrupar vendas por mês para a seção inferior
  const vendasPorMes: { [mes: string]: number } = {};
  vendas.forEach(v => {
    const dataObj = new Date(v.data);
    const mes = `${dataObj.toLocaleString('pt-BR', { month: 'long' })} ${dataObj.getFullYear()}`;
    vendasPorMes[mes] = (vendasPorMes[mes] || 0) + v.valor * v.quantidade;
  });

  return (
    <ScrollView style={styles.container}>
      {/* Botões no topo */}
      <View style={styles.topButtons}>
        <TouchableOpacity
          style={styles.btn}
          onPress={() => navigation.navigate({ name: 'Registrar', params: {} })}
        >
          <Text style={styles.btnText}>Registrar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.btn}
          onPress={() => navigation.navigate({ name: 'Historico', params: undefined })}
        >
          <Text style={styles.btnText}>Histórico</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.btn}
          onPress={() => navigation.navigate({ name: 'Itens', params: undefined })}
        >
          <Text style={styles.btnText}>Itens</Text>
        </TouchableOpacity>
      </View>

      {/* Cards de resumo */}
      <View style={styles.cards}>
        <View style={[styles.card, { backgroundColor: '#4f46e5' }]}>
          <Text style={styles.cardTitle}>Total do Mês</Text>
          <Text style={styles.cardValue}>R$ {totalMesAtual.toFixed(2)}</Text>
        </View>
        <View style={[styles.card, { backgroundColor: '#10b981' }]}>
          <Text style={styles.cardTitle}>Vendas</Text>
          <Text style={styles.cardValue}>{labels.length}</Text>
        </View>
      </View>
      <TouchableOpacity
  style={styles.btn}
  onPress={() => navigation.navigate('Custos')}
>
  <Text style={styles.btnText}>Registrar Custo</Text>
</TouchableOpacity>

      {/* Gráfico animado */}
      <BarChart
        data={{
          labels,
          datasets: [{ data }],
        }}
        width={screenWidth}
        height={300} // maior para visualização
        yAxisLabel="R$ "
        yAxisSuffix=""
        fromZero
        showValuesOnTopOfBars
        chartConfig={{
          backgroundColor: '#3b82f6',
          backgroundGradientFrom: '#3b82f6',
          backgroundGradientTo: '#93c5fd',
          decimalPlaces: 2,
          color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`, // barras pretas
          labelColor: (opacity = 1) => `rgba(0,0,0,${opacity})`,
          style: { borderRadius: 20 },
          propsForLabels: { fontSize: 10 },
        }}
        style={{ marginVertical: 12, borderRadius: 20 }}
        verticalLabelRotation={0}
        yLabelsOffset={10}
      />

      {/* Seção de meses anteriores */}
      <View style={{ marginTop: 20 }}>
        <Text style={{ fontWeight: 'bold', fontSize: 16, marginBottom: 10 }}>Meses Anteriores</Text>
        {Object.entries(vendasPorMes).map(([mes, totalMes]) => (
          <TouchableOpacity
            key={mes}
            style={{
              padding: 12,
              backgroundColor: '#e5e7eb',
              borderRadius: 8,
              marginBottom: 8,
            }}
            onPress={() => console.log('Clicou no mês:', mes)}
          >
            <Text style={{ fontWeight: 'bold' }}>{mes}</Text>
            <Text>R$ {totalMes.toFixed(2)}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f3f4f6' },
  topButtons: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  btn: { backgroundColor: '#6366f1', paddingVertical: 10, paddingHorizontal: 15, borderRadius: 8 },
  btnText: { color: 'white', fontWeight: 'bold' },
  cards: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  card: { flex: 1, padding: 15, borderRadius: 10, marginHorizontal: 5 },
  cardTitle: { color: 'white', fontSize: 16 },
  cardValue: { color: 'white', fontSize: 20, fontWeight: 'bold', marginTop: 5 },
});
