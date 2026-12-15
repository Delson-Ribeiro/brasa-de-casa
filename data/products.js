// Cardápio da Brasa de Casa. Para mudar preço ou item, edite só este arquivo.
// Para esgotar um item, troque avail para false.

export const categories = [
  { value: 'hamburguer', label: 'Hambúrgueres', icon: '🍔' },
  { value: 'adicional',  label: 'Adicionais',   icon: '➕' },
  { value: 'bebida',     label: 'Bebidas',      icon: '🥤' },
];

const base = 'Pão, blend bovino 140g, queijo prato';
const duplo = 'Pão, 2 blends bovinos 140g, queijo prato';

const products = [
  { id: 1,  cat: 'hamburguer', name: 'Tradicional com Cebola', desc: `${base}, maionese de churrasco, cebola crispy`,  price: 24.00, avail: true },
  { id: 2,  cat: 'hamburguer', name: 'Tradicional sem Cebola', desc: `${base}, maionese de churrasco`,                 price: 22.00, avail: true },
  { id: 3,  cat: 'hamburguer', name: 'Duplo com Cebola',       desc: `${duplo}, maionese de churrasco, cebola crispy`, price: 32.00, avail: true },
  { id: 4,  cat: 'hamburguer', name: 'Duplo sem Cebola',       desc: `${duplo}, maionese de churrasco`,                price: 30.00, avail: true },
  { id: 5,  cat: 'hamburguer', name: 'X-Bacon',                desc: `${base}, bacon, maionese de churrasco`,          price: 26.00, avail: true },
  { id: 6,  cat: 'hamburguer', name: 'X-Bacon Duplo',          desc: `${duplo}, bacon, maionese de churrasco`,         price: 34.00, avail: true },
  { id: 7,  cat: 'hamburguer', name: 'Suíno',                  desc: 'Pão, blend suíno de copa lombo e bacon 140g, queijo prato, maionese de churrasco, geleia de pimenta', price: 28.90, avail: true },

  { id: 8,  cat: 'adicional',  name: 'Adicional',   desc: 'Geleia de pimenta, maionese, bacon e cebola, por unidade', price: 2.99, avail: true,
    options: ['Geleia de pimenta', 'Maionese', 'Bacon', 'Cebola'] },
  { id: 9,  cat: 'adicional',  name: 'Blend Extra', desc: 'Bovino ou suíno, 140g', price: 7.99, avail: true,
    options: ['Blend bovino', 'Blend suíno'] },

  { id: 10, cat: 'bebida',     name: 'Refri Lata', desc: 'Escolha o sabor ao adicionar.', price: 7.00, avail: true,
    choices: ['Coca-Cola', 'Coca-Cola Zero', 'Guaraná', 'Guaraná Zero', 'Sprite', 'Sprite Zero', 'Fanta', 'Fanta Uva'] },
  { id: 11, cat: 'bebida',     name: 'H2O',        desc: '', price: 8.00, avail: true },
  { id: 12, cat: 'bebida',     name: 'FYS',        desc: '', price: 6.00, avail: true },
];

export default products;
