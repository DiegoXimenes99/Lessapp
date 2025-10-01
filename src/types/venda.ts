export type Venda = {
  id: string;
  item: string;
  quantidade: number;
  valor: number;
  data: string;
  cliente?: string;        // opcional
  descricao?: string;      // opcional
  metodoPagamento?: string; // opcional
};
