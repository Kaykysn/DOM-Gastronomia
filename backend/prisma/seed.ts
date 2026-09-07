import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import { PrismaClient, ExperienceType } from '@prisma/client';
import { hashPassword } from '../src/utils/password.js';

const prisma = new PrismaClient();

// Mapeamento canônico das experiências - valores do frontend para o enum do banco
const EXPERIENCE_MAP: Record<string, ExperienceType> = {
  'salao': ExperienceType.SALAO,
  'sushi-bar': ExperienceType.SUSHI_BAR,
  'omakase': ExperienceType.OMAKASE,
  'comemoracao': ExperienceType.COMEMORACAO,
};

// Dados do cardápio sincronizados com o frontend (src/data/menuData.ts)
const CATEGORIES = [
  { id: 'entradas', name: 'Entradas', japaneseTitle: '前菜', description: 'Crudos, lâminas delicadas e antepastos para despertar o paladar.', sortOrder: 1 },
  { id: 'japones', name: 'Japonês', japaneseTitle: '和食', description: 'Culinária oriental contemporânea com respeito às técnicas milenares.', sortOrder: 2 },
  { id: 'sushi', name: 'Sushi', japaneseTitle: '寿司', description: 'Niguiris autorais, sashimis nobres e combinados do sushiman.', sortOrder: 3 },
  { id: 'pizzas', name: 'Pizzas', description: 'Massas de fermentação lenta com coberturas refinadas da casa.', sortOrder: 4 },
  { id: 'massas-risotos', name: 'Massas & Risotos', description: 'Preparações artesanais com reduções ricas em sabor e cremosidade.', sortOrder: 5 },
  { id: 'carnes', name: 'Carnes', description: 'Cortes nobres preparados com ponto e selagem milimétricos.', sortOrder: 6 },
  { id: 'peixes', name: 'Peixes', japaneseTitle: '鮮魚', description: 'Peixes nobres frescos grelhados e finalizados com toques autorais.', sortOrder: 7 },
  { id: 'frutos-do-mar', name: 'Frutos do Mar', japaneseTitle: '海鮮', description: 'Vieiras, polvo, lagostins e camarões nobres selecionados.', sortOrder: 8 },
  { id: 'sobremesas', name: 'Sobremesas', japaneseTitle: '甘味', description: 'Finalizações com texturas e doçura equilibrada.', sortOrder: 9 },
  { id: 'bebidas', name: 'Bebidas', description: 'Águas nobres, chás especiais, sucos naturais e cervejas.', sortOrder: 10 },
  { id: 'drinks', name: 'Drinks', japaneseTitle: '酒', description: 'Coquetelaria clássica e criações com botânicos orientais.', sortOrder: 11 },
];

const PRODUCTS = [
  {
    id: 'prod-sushi-01',
    name: 'Niguiri de Salmão com Trufas Brancas',
    slug: 'niguiri-salmao-trufas',
    categoryId: 'sushi',
    japaneseName: 'トリュフサーモン',
    description: 'Barriga de salmão fresca levemente maçaricada, azeite trufado artesanal, flor de sal e raspas de limão siciliano.',
    priceCents: null,
    priceOnRequest: true,
    pairing: 'Espumante Brut ou Saquê Junmai Daiginjo',
    tag: 'Destaque',
    featured: true,
    active: true,
    sortOrder: 1,
  },
  {
    id: 'prod-sushi-02',
    name: 'Combinado Contemporâneo DOM (32 peças)',
    slug: 'combinado-dom-32',
    categoryId: 'sushi',
    japaneseName: '特選盛り合わせ',
    description: 'Seleção harmoniosa com sashimis nobres, niguiris especiais, uramakis autorais e dyo do chef.',
    priceCents: null,
    priceOnRequest: true,
    pairing: 'Vinho Branco Sauvignon Blanc ou Vinho Rosé',
    tag: 'Para Compartilhar',
    featured: true,
    active: true,
    sortOrder: 2,
  },
  {
    id: 'prod-jap-01',
    name: 'Sashimi Seleção de Atum e Salmão',
    slug: 'sashimi-selecao-atum-salmao',
    categoryId: 'japones',
    japaneseName: '刺身盛り合わせ',
    description: 'Lâminas frescas cortadas com precisão na hora, acompanhadas de wasabi fresco e brotos.',
    priceCents: null,
    priceOnRequest: true,
    pairing: 'Cerveja Japonesa ou Chá Verde Hojicha',
    tag: 'Fresco',
    featured: false,
    active: true,
    sortOrder: 1,
  },
  {
    id: 'prod-ent-01',
    name: 'Carpaccio de Polvo com Ponzu Artesanal',
    slug: 'carpaccio-polvo-ponzu',
    categoryId: 'entradas',
    japaneseName: '蛸カルパッチョ',
    description: 'Lâminas ultrafinas de polvo cozido em baixa temperatura, molho ponzu cítrico e crispy crocante.',
    priceCents: null,
    priceOnRequest: true,
    pairing: 'Vinho Verde ou Chardonnay Mineral',
    tag: 'Cítrico',
    featured: false,
    active: true,
    sortOrder: 1,
  },
  {
    id: 'prod-mar-01',
    name: 'Vieiras Seladas com Manteiga de Shissô',
    slug: 'vieiras-seladas-shisso',
    categoryId: 'frutos-do-mar',
    japaneseName: '帆立貝のソテー',
    description: 'Vieiras canadenses tenras seladas na manteiga clarificada, finalizadas com redução balsâmica e shissô.',
    priceCents: null,
    priceOnRequest: true,
    pairing: 'Champagne ou Vinho Branco Amadeirado',
    tag: 'Frutos do Mar',
    featured: true,
    active: true,
    sortOrder: 1,
  },
  {
    id: 'prod-car-01',
    name: 'Black Angus ao Glaze de Missô Nobre',
    slug: 'black-angus-glaze-misso',
    categoryId: 'carnes',
    description: 'Corte nobre grelhado na brasa ao ponto exato, emulsão suave de missô e cogumelos grelhados.',
    priceCents: null,
    priceOnRequest: true,
    pairing: 'Vinho Tinto Syrah ou Cabernet Franc',
    tag: 'Grelhado',
    featured: true,
    active: true,
    sortOrder: 1,
  },
  {
    id: 'prod-mas-01',
    name: 'Risoto de Camarões Rosa ao Limão Siciliano',
    slug: 'risoto-camaroes-limao-siciliano',
    categoryId: 'massas-risotos',
    description: 'Arroz carnaroli italiano, caldo enriquecido de crustáceos, camarões rosa salteados e perfume cítrico.',
    priceCents: null,
    priceOnRequest: true,
    pairing: 'Pinot Grigio ou Vinho Branco Seco',
    tag: 'Artesanal',
    featured: false,
    active: true,
    sortOrder: 1,
  },
  {
    id: 'prod-piz-01',
    name: 'Pizza Artesanal de Prosciutto & Trufas',
    slug: 'pizza-prosciutto-trufas',
    categoryId: 'pizzas',
    description: 'Massa fermentada por 48h, molho de tomates pelados italianos, mozzarella fior di latte e lâminas de presunto cru com azeite trufado.',
    priceCents: null,
    priceOnRequest: true,
    pairing: 'Vinho Tinto Chianti Clássico',
    tag: 'Fermentação Lenta',
    featured: false,
    active: true,
    sortOrder: 1,
  },
  {
    id: 'prod-drk-01',
    name: 'DOM Smoke Yuzu Negroni (Autoral)',
    slug: 'dom-smoke-yuzu-negroni',
    categoryId: 'drinks',
    description: 'Gin infuso com chá verde Sencha, vermute rosso premium, Campari, toque cítrico de yuzu e defumação aromática de macieira.',
    priceCents: null,
    priceOnRequest: true,
    pairing: 'Aperitivo inicial',
    tag: 'Coquetel Autoral',
    featured: true,
    active: true,
    sortOrder: 1,
  },
  {
    id: 'prod-sob-01',
    name: 'Fondant de Chocolate Belga & Matcha Uji',
    slug: 'fondant-chocolate-matcha',
    categoryId: 'sobremesas',
    description: 'Bolo quente com coração cremoso de chá verde ceremonial japonês, servido com sorbet artesanal cítrico.',
    priceCents: null,
    priceOnRequest: true,
    pairing: 'Café Espresso ou Licor de Ameixa Umeshu',
    tag: 'Sobremesa do Chef',
    featured: false,
    active: true,
    sortOrder: 1,
  },
];

export async function seedMenu(client: PrismaClient): Promise<void> {
  const categoryIds = new Map<string, string>();
  for (const cat of CATEGORIES) {
    const category = await client.category.upsert({
      where: { slug: cat.id }, update: {},
      create: { slug: cat.id, name: cat.name, japaneseTitle: cat.japaneseTitle,
        description: cat.description, sortOrder: cat.sortOrder, active: true },
    });
    categoryIds.set(cat.id, category.id);
  }
  for (const prod of PRODUCTS) {
    const categoryId = categoryIds.get(prod.categoryId);
    if (!categoryId) throw new Error('Categoria do seed não encontrada');
    const { id: _legacyId, ...data } = prod;
    await client.product.upsert({ where: { slug: prod.slug }, update: {}, create: { ...data, categoryId } });
  }
}

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim();
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 200) {
    throw new Error('Defina SEED_ADMIN_EMAIL com um e-mail válido');
  }
  const existing = await prisma.admin.findUnique({ where: { email } });
  if (!existing) {
    const password = process.env.SEED_ADMIN_PASSWORD;
    if (!password || password.length < 12 || Buffer.byteLength(password, 'utf8') > 72 || /(troque|placeholder|change.?me)/i.test(password)) {
      throw new Error('Defina uma senha inicial exclusiva: mínimo de 12 caracteres e máximo de 72 bytes');
    }
    await prisma.admin.create({ data: { email, passwordHash: await hashPassword(password) } });
    console.log('Admin criado. Remova SEED_ADMIN_PASSWORD do ambiente e troque a senha após o primeiro acesso.');
  } else {
    console.log('Admin existente preservado.');
  }
  await seedMenu(prisma);
  console.log('Seed concluído. Conteúdos, preços, imagens e senhas existentes foram preservados.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(() => {
    console.error('Falha no seed. Confira o banco, as migrations e as variáveis SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD.');
    process.exitCode = 1;
  }).finally(async () => { await prisma.$disconnect(); });
}
