import type { Product, MenuCategory, FeaturedDish } from '../types';

export const MENU_CATEGORIES: MenuCategory[] = [
  { id: 'todos', name: 'Todos', description: 'Visão completa das criações gastronômicas da casa.' },
  { id: 'entradas', name: 'Entradas', japaneseTitle: '前菜', description: 'Crudos, lâminas delicadas e antepastos para despertar o paladar.' },
  { id: 'japones', name: 'Japonês', japaneseTitle: '和食', description: 'Culinária oriental contemporânea com respeito às técnicas milenares.' },
  { id: 'sushi', name: 'Sushi', japaneseTitle: '寿司', description: 'Niguiris autorais, sashimis nobres e combinados do sushiman.' },
  { id: 'pizzas', name: 'Pizzas', description: 'Massas de fermentação lenta com coberturas refinadas da casa.' },
  { id: 'massas-risotos', name: 'Massas & Risotos', description: 'Preparações artesanais com reduções ricas em sabor e cremosidade.' },
  { id: 'carnes', name: 'Carnes', description: 'Cortes nobres preparados com ponto e selagem milimétricos.' },
  { id: 'peixes', name: 'Peixes', japaneseTitle: '鮮魚', description: 'Peixes nobres frescos grelhados e finalizados com toques autorais.' },
  { id: 'frutos-do-mar', name: 'Frutos do Mar', japaneseTitle: '海鮮', description: 'Vieiras, polvo, lagostins e camarões nobres selecionados.' },
  { id: 'sobremesas', name: 'Sobremesas', japaneseTitle: '甘味', description: 'Finalizações com texturas e doçura equilibrada.' },
  { id: 'bebidas', name: 'Bebidas', description: 'Águas nobres, chás especiais, sucos naturais e cervejas.' },
  { id: 'drinks', name: 'Drinks', japaneseTitle: '酒', description: 'Coquetelaria clássica e criações com botânicos orientais.' }
];

// Estrutura oficial de produtos preparada para inserção do cardápio completo da casa
export const PRODUCTS_CATALOG: Product[] = [
  {
    id: 'prod-sushi-01',
    name: 'Niguiri de Salmão com Trufas Brancas',
    slug: 'niguiri-salmao-trufas',
    category: 'sushi',
    japaneseName: 'トリュフサーモン',
    description: 'Barriga de salmão fresca levemente maçaricada, azeite trufado artesanal, flor de sal e raspas de limão siciliano.',
    price: 'Sob consulta',
    image: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=800&q=85',
    featured: true,
    available: true,
    tags: ['Destaque', 'Crudo', 'Sem Glúten'],
    pairing: 'Espumante Brut ou Saquê Junmai Daiginjo'
  },
  {
    id: 'prod-sushi-02',
    name: 'Combinado Contemporâneo DOM (32 peças)',
    slug: 'combinado-dom-32',
    category: 'sushi',
    japaneseName: '特選盛り合わせ',
    description: 'Seleção harmoniosa com sashimis nobres, niguiris especiais, uramakis autorais e dyo do chef.',
    price: 'Sob consulta',
    image: 'https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=800&q=85',
    featured: true,
    available: true,
    tags: ['Para Compartilhar', 'Seleção do Chef'],
    pairing: 'Vinho Branco Sauvignon Blanc ou Vinho Rosé'
  },
  {
    id: 'prod-jap-01',
    name: 'Sashimi Seleção de Atum e Salmão',
    slug: 'sashimi-selecao-atum-salmao',
    category: 'japones',
    japaneseName: '刺身盛り合わせ',
    description: 'Lâminas frescas cortadas com precisão na hora, acompanhadas de wasabi fresco e brotos.',
    price: 'Sob consulta',
    image: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=85',
    featured: false,
    available: true,
    tags: ['Fresco', 'Sem Glúten'],
    pairing: 'Cerveja Japonesa ou Chá Verde Hojicha'
  },
  {
    id: 'prod-ent-01',
    name: 'Carpaccio de Polvo com Ponzu Artesanal',
    slug: 'carpaccio-polvo-ponzu',
    category: 'entradas',
    japaneseName: '蛸カルパッチョ',
    description: 'Lâminas ultrafinas de polvo cozido em baixa temperatura, molho ponzu cítrico e crispy crocante.',
    price: 'Sob consulta',
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=85',
    featured: false,
    available: true,
    tags: ['Cítrico', 'Entrada Nobre'],
    pairing: 'Vinho Verde ou Chardonnay Mineral'
  },
  {
    id: 'prod-mar-01',
    name: 'Vieiras Seladas com Manteiga de Shissô',
    slug: 'vieiras-seladas-shisso',
    category: 'frutos-do-mar',
    japaneseName: '帆立貝のソテー',
    description: 'Vieiras canadenses tenras seladas na manteiga clarificada, finalizadas com redução balsâmica e shissô.',
    price: 'Sob consulta',
    image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=85',
    featured: true,
    available: true,
    tags: ['Frutos do Mar', 'Chef'],
    pairing: 'Champagne ou Vinho Branco Amadeirado'
  },
  {
    id: 'prod-car-01',
    name: 'Black Angus ao Glaze de Missô Nobre',
    slug: 'black-angus-glaze-misso',
    category: 'carnes',
    description: 'Corte nobre grelhado na brasa ao ponto exato, emulsão suave de missô e cogumelos grelhados.',
    price: 'Sob consulta',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=85',
    featured: true,
    available: true,
    tags: ['Grelhado', 'Corte Nobre'],
    pairing: 'Vinho Tinto Syrah ou Cabernet Franc'
  },
  {
    id: 'prod-mas-01',
    name: 'Risoto de Camarões Rosa ao Limão Siciliano',
    slug: 'risoto-camaroes-limao-siciliano',
    category: 'massas-risotos',
    description: 'Arroz carnaroli italiano, caldo enriquecido de crustáceos, camarões rosa salteados e perfume cítrico.',
    price: 'Sob consulta',
    image: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=800&q=85',
    featured: false,
    available: true,
    tags: ['Artesanal', 'Cremoso'],
    pairing: 'Pinot Grigio ou Vinho Branco Seco'
  },
  {
    id: 'prod-piz-01',
    name: 'Pizza Artesanal de Prosciutto & Trufas',
    slug: 'pizza-prosciutto-trufas',
    category: 'pizzas',
    description: 'Massa fermentada por 48h, molho de tomates pelados italianos, mozzarella fior di latte e lâminas de presunto cru com azeite trufado.',
    price: 'Sob consulta',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=85',
    featured: false,
    available: true,
    tags: ['Fermentação Lenta', 'Forno Nobre'],
    pairing: 'Vinho Tinto Chianti Clássico'
  },
  {
    id: 'prod-drk-01',
    name: 'DOM Smoke Yuzu Negroni (Autoral)',
    slug: 'dom-smoke-yuzu-negroni',
    category: 'drinks',
    description: 'Gin infuso com chá verde Sencha, vermute rosso premium, Campari, toque cítrico de yuzu e defumação aromática de macieira.',
    price: 'Sob consulta',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=85',
    featured: true,
    available: true,
    tags: ['Coquetel Autoral', 'Defumado'],
    pairing: 'Aperitivo inicial'
  },
  {
    id: 'prod-sob-01',
    name: 'Fondant de Chocolate Belga & Matcha Uji',
    slug: 'fondant-chocolate-matcha',
    category: 'sobremesas',
    description: 'Bolo quente com coração cremoso de chá verde ceremonial japonês, servido com sorbet artesanal cítrico.',
    price: 'Sob consulta',
    image: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=800&q=85',
    featured: false,
    available: true,
    tags: ['Sobremesa do Chef', 'Equilíbrio'],
    pairing: 'Café Espresso ou Licor de Ameixa Umeshu'
  }
];

export const FEATURED_DISHES: FeaturedDish[] = [
  {
    id: 'feat-01',
    title: 'Combinado Contemporâneo DOM',
    japaneseTitle: '特選盛り合わせ',
    subtitle: 'A harmonia perfeita entre peixes nobres e toques modernos',
    description: 'Concebido para momentos a dois ou partilhas sofisticadas, o combinado reúne os melhores cortes de salmão, atum e vieiras do dia, finalizados com azeite de trufas brancas e flor de sal.',
    image: 'https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=1200&q=85',
    tag: 'Seleção Exclusiva da Noite',
    pairing: 'Harmoniza com Saquê Junmai Daiginjo ou Vinho Branco Sauvignon Blanc'
  },
  {
    id: 'feat-02',
    title: 'Niguiris Nobres com Foie Gras & Massago',
    japaneseTitle: '極上握り寿司',
    subtitle: 'Texturas contrastantes seladas na chama do maçarico',
    description: 'A gordura nobre do foie gras funde-se à sutil crocância das ovas de massago e à temperatura precisa do arroz artesanal.',
    image: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=1200&q=85',
    tag: 'Criação do Sushiman',
    pairing: 'Harmoniza com Espumante Brut Champenoise'
  },
  {
    id: 'feat-03',
    title: 'Black Angus ao Glaze de Missô',
    japaneseTitle: '和牛味噌焼き',
    subtitle: 'O encontro do fogo e do umami profundo',
    description: 'Corte nobre com marmoreio superior grelhado na brasa ao ponto exato, envolto em redução aveludada de missô doce e cogumelos salteados.',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=85',
    tag: 'Destaque da Cozinha Quente',
    pairing: 'Harmoniza com Vinho Tinto Syrah ou Cabernet Franc'
  }
];
