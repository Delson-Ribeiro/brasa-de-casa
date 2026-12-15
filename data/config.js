// Dados da loja. Campos vazios não aparecem no site.
const config = {
  nome: 'Brasa de Casa',
  whatsapp: '',      // com DDI e DDD, só números. Ex.: '55DDNNNNNNNNN'
  instagram: '',     // só o usuário, sem @
  telefone: '',
  endereco: '',
  horario: '',
  fuso: 'America/Sao_Paulo',
  // Endereço que vai dentro dos QR codes.
  // Vazio = IP do computador na rede da loja (só funciona no Wi-Fi da loja).
  // Para pedir pelo 4G, coloque o endereço público, ex.: 'https://loja.tail1234.ts.net'
  siteUrl: '',
  mesas: 20,         // quantidade de mesas do salão
  taxaEntrega: null, // número (ex.: 5) ou null para "a combinar"
  pagamentos: ['Pix', 'Cartão', 'Dinheiro'],
};

export default config;
