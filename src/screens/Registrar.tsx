import React, { useState, useEffect, useRef } from 'react';
import { View, TextInput, Button, Text, Alert, StyleSheet, ScrollView, Animated } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { salvarVenda, editarVenda } from '../storage/vendas';
import { Venda } from '../types/venda';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from './rotas';

type Props = NativeStackScreenProps<RootStackParamList, 'Registrar'>;

export default function Registrar({ route, navigation }: Props) {
  const vendaEdit = route.params?.venda;

  const [item, setItem] = useState(vendaEdit?.item || '');
  const [quantidade, setQuantidade] = useState(vendaEdit?.quantidade.toString() || '');
  const [valor, setValor] = useState(vendaEdit?.valor.toFixed(2).replace('.', ',') || '');
  const [cliente, setCliente] = useState(vendaEdit?.cliente || '');
  const [descricao, setDescricao] = useState(vendaEdit?.descricao || '');
  const [metodoPagamento, setMetodoPagamento] = useState(vendaEdit?.metodoPagamento || 'Dinheiro');
  const [dataVenda, setDataVenda] = useState(vendaEdit?.data ? formatarData(vendaEdit.data) : '');

  // Animated values
  const slideAnim = useRef(new Animated.Value(50)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const gerarId = () => Math.random().toString(36).substring(2, 10);

  // Formatar data ISO para DD/MM/AAAA
  function formatarData(iso: string) {
    const d = new Date(iso);
    const dia = String(d.getDate()).padStart(2, '0');
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const ano = d.getFullYear();
    return `${dia}/${mes}/${ano}`;
  }

  const handleValorChange = (text: string) => {
    let numero = text.replace(/\D/g, '');
    numero = (parseInt(numero || '0') / 100).toFixed(2);
    setValor(numero.replace('.', ','));
  };

  const handleDataChange = (text: string) => {
    let numero = text.replace(/\D/g, '');
    if (numero.length > 8) numero = numero.slice(0, 8);

    if (numero.length > 4) numero = numero.replace(/(\d{2})(\d{2})(\d+)/, '$1/$2/$3');
    else if (numero.length > 2) numero = numero.replace(/(\d{2})(\d+)/, '$1/$2');

    setDataVenda(numero);
  };

  const salvar = async () => {
    if (!item || !quantidade || !valor || !dataVenda) {
      Alert.alert('Preencha os campos obrigatórios: Item, Quantidade, Valor e Data');
      return;
    }

    const valorNumero = parseFloat(valor.replace(',', '.'));

    const [dia, mes, ano] = dataVenda.split('/');
    const dataISO = new Date(`${ano}-${mes}-${dia}`).toISOString();

    const novaVenda: Venda = {
      id: vendaEdit ? vendaEdit.id : gerarId(),
      item: item.trim(),
      quantidade: parseInt(quantidade),
      valor: valorNumero,
      data: dataISO,
      cliente: cliente.trim() || undefined,
      descricao: descricao.trim() || undefined,
      metodoPagamento: metodoPagamento || undefined,
    };

    try {
      if (vendaEdit) {
        await editarVenda(novaVenda);
        Alert.alert('Venda editada!');
      } else {
        await salvarVenda(novaVenda);
        Alert.alert('Venda salva!');
      }

      setItem('');
      setQuantidade('');
      setValor('');
      setCliente('');
      setDescricao('');
      setMetodoPagamento('Dinheiro');
      setDataVenda('');
      navigation.navigate('Historico');
    } catch (e) {
      console.error('Erro ao salvar/editar venda', e);
      Alert.alert('Ocorreu um erro ao salvar a venda.');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Animated.View
        style={{
          transform: [{ translateY: slideAnim }],
          opacity: opacityAnim,
        }}
      >
        <Text style={styles.label}>Item:</Text>
        <TextInput
          value={item}
          onChangeText={setItem}
          style={styles.input}
          placeholder="Nome do item"
        />

        <Text style={styles.label}>Quantidade:</Text>
        <TextInput
          value={quantidade}
          onChangeText={setQuantidade}
          keyboardType="number-pad"
          style={styles.input}
          placeholder="0"
        />

        <Text style={styles.label}>Valor:</Text>
        <View style={{ position: 'relative', marginBottom: 15 }}>
          <Text style={styles.currency}>R$</Text>
          <TextInput
            value={valor}
            onChangeText={handleValorChange}
            keyboardType="number-pad"
            style={[styles.input, { paddingLeft: 35 }]}
            placeholder="0,00"
          />
        </View>

        <Text style={styles.label}>Data da Venda:</Text>
        <TextInput
          value={dataVenda}
          onChangeText={handleDataChange}
          keyboardType="number-pad"
          style={styles.input}
          placeholder="DD/MM/AAAA"
        />

        <Text style={styles.label}>Cliente (opcional):</Text>
        <TextInput
          value={cliente}
          onChangeText={setCliente}
          style={styles.input}
          placeholder="Nome do cliente"
        />

        <Text style={styles.label}>Descrição (opcional):</Text>
        <TextInput
          value={descricao}
          onChangeText={setDescricao}
          style={[styles.input, { height: 80 }]}
          placeholder="Anotações sobre a venda"
          multiline
        />

        <Text style={styles.label}>Método de Pagamento:</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={metodoPagamento}
            onValueChange={(value) => setMetodoPagamento(value)}
            style={styles.picker}
          >
            <Picker.Item label="Dinheiro" value="Dinheiro" />
            <Picker.Item label="Pix" value="Pix" />
            <Picker.Item label="Cartão de Débito" value="Cartão de Débito" />
            <Picker.Item label="Cartão de Crédito" value="Cartão de Crédito" />
            <Picker.Item label="Outro" value="Outro" />
          </Picker>
        </View>

        <Button title={vendaEdit ? 'Salvar Alterações' : 'Salvar Venda'} onPress={salvar} />
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  label: { marginBottom: 5, fontWeight: 'bold' },
  input: {
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 5,
    marginBottom: 15,
    padding: 10,
  },
  currency: {
    position: 'absolute',
    left: 10,
    top: 12,
    color: '#999',
    fontWeight: 'bold',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 5,
    marginBottom: 15,
  },
  picker: {
    height: 50,
    width: '100%',
    color: '#000',
  },
});
