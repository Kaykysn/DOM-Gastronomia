import type { ScheduleDay, MenuCategory, MenuItem } from '../types';

export const RESTAURANT_INFO = {
  name: 'DOM Gastronomia',
  shortName: 'DOM',
  tagline: 'Japão Contemporâneo & Sushi Bar',
  subtitle: 'Gastronomia sensorial, cortes nobres e atmosfera noturna no Parque Tamandaré.',
  address: {
    street: 'Rua Mariano de Brito, 98',
    neighborhood: 'Parque Tamandaré',
    city: 'Campos dos Goytacazes',
    state: 'RJ',
    cep: '28035-055',
    fullFormatted: 'Rua Mariano de Brito, 98 - Parque Tamandaré, Campos dos Goytacazes - RJ, CEP 28035-055'
  },
  contact: {
    phoneDisplay: '(22) 99840-2503',
    phoneRaw: '5522998402503',
    whatsappUrl: 'https://wa.me/5522998402503',
    instagram: '@dom_gastronomia',
    instagramUrl: 'https://instagram.com/dom_gastronomia'
  },
  links: {
    googleMaps: 'https://www.google.com/maps/search/?api=1&query=DOM+Gastronomia+Rua+Mariano+de+Brito+98+Parque+Tamandare+Campos+dos+Goytacazes+RJ',
    waze: 'https://waze.com/ul?q=Rua%20Mariano%20de%20Brito%2098%20Campos%20dos%20Goytacazes',
    uber: 'https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=Rua%20Mariano%20de%20Brito%2C%2098%20-%20Parque%20Tamandar%C3%A9%2C%20Campos%20dos%20Goytacazes%20-%20RJ'
  }
};

export const WEEKLY_SCHEDULE: ScheduleDay[] = [
  { day: 'Segunda-feira', short: 'Seg', isOpen: false, note: 'Descanso da equipe' },
  { day: 'Terça-feira', short: 'Ter', isOpen: true, openTime: '18:30', closeTime: '00:00' },
  { day: 'Quarta-feira', short: 'Qua', isOpen: true, openTime: '18:30', closeTime: '00:00' },
  { day: 'Quinta-feira', short: 'Qui', isOpen: true, openTime: '18:30', closeTime: '00:00' },
  { day: 'Sexta-feira', short: 'Sex', isOpen: true, openTime: '18:30', closeTime: '01:00' },
  { day: 'Sábado', short: 'Sáb', isOpen: true, openTime: '18:30', closeTime: '01:00' },
  { day: 'Domingo', short: 'Dom', isOpen: true, openTime: '18:30', closeTime: '00:00' }
];

export function getLiveRestaurantStatus(): {
  isOpenNow: boolean;
  statusText: string;
  subText: string;
  isTodayOpen: boolean;
  todaySchedule?: ScheduleDay;
} {
  const now = new Date();
  const dayIndex = now.getDay(); // 0 = Domingo, 1 = Segunda, ..., 6 = Sábado
  
  // Mapping JS getDay() to WEEKLY_SCHEDULE:
  // 0 -> index 6 (Domingo)
  // 1 -> index 0 (Segunda)
  // 2 -> index 1 (Terça)
  // 3 -> index 2 (Quarta)
  // 4 -> index 3 (Quinta)
  // 5 -> index 4 (Sexta)
  // 6 -> index 5 (Sábado)
  const scheduleIndex = dayIndex === 0 ? 6 : dayIndex - 1;
  const today = WEEKLY_SCHEDULE[scheduleIndex];

  if (!today.isOpen) {
    return {
      isOpenNow: false,
      statusText: 'Fechado hoje',
      subText: 'Reabrimos terça-feira às 18:30',
      isTodayOpen: false,
      todaySchedule: today
    };
  }

  const currentHours = now.getHours();
  const currentMinutes = now.getMinutes();
  const currentTimeDec = currentHours + currentMinutes / 60;

  // Open is 18:30 = 18.5
  const openDec = 18.5;
  // Close: 00:00 = 24.0 (or next morning 0.0), 01:00 = 25.0 (or 1.0)
  const isWeekendLate = today.closeTime === '01:00';

  // Check if currently operating (between 18:30 and midnight/1am, or early morning 00:00 - 01:00 if friday/saturday)
  let isOpenNow = false;
  if (currentTimeDec >= openDec && currentTimeDec < 24) {
    isOpenNow = true;
  } else if (currentTimeDec < 1.0 && isWeekendLate) {
    isOpenNow = true;
  }

  if (isOpenNow) {
    return {
      isOpenNow: true,
      statusText: 'Aberto agora',
      subText: `Até às ${today.closeTime}`,
      isTodayOpen: true,
      todaySchedule: today
    };
  }

  if (currentTimeDec < openDec) {
    return {
      isOpenNow: false,
      statusText: 'Abre hoje às 18:30',
      subText: `Horário de funcionamento: 18:30 às ${today.closeTime}`,
      isTodayOpen: true,
      todaySchedule: today
    };
  }

  return {
    isOpenNow: false,
    statusText: 'Fechado no momento',
    subText: 'Reabrimos no próximo turno às 18:30',
    isTodayOpen: true,
    todaySchedule: today
  };
}

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: 'destaques',
    name: 'Seleção do Chef',
    japaneseTitle: 'シェフのおすすめ',
    description: 'Criações exclusivas que traduzem a precisão oriental e o frescor máximo dos insumos.'
  },
  {
    id: 'sashimi-niguiri',
    name: 'Sashimi & Niguiri Autoral',
    japaneseTitle: '握り寿司',
    description: 'Cortes nobres curados com respeito ao ciclo natural, toques trufados e finalização com flor de sal.'
  },
  {
    id: 'combinados',
    name: 'Combinados Contemporâneos',
    japaneseTitle: '盛り合わせ',
    description: 'Composições balanceadas concebidas para degustações individuais e partilhas sofisticadas.'
  },
  {
    id: 'quentes-robata',
    name: 'Cozinha Quente & Robata',
    japaneseTitle: '炉端焼き',
    description: 'O calor da brasa, reduções umami de longa infusão e cortes nobres preparados à perfeição.'
  },
  {
    id: 'entradas',
    name: 'Entradas & Crudos',
    japaneseTitle: '前菜',
    description: 'Aberturas delicadas que despertam o paladar com contrastes cítricos, crocantes e aromáticos.'
  },
  {
    id: 'coquetelaria',
    name: 'Coquetelaria & Saquês',
    japaneseTitle: '酒とカクテル',
    description: 'Mixologia inspirada em botânicos orientais, saquês premium e carta de vinhos curada.'
  }
];

// Curated high-end menu architecture ready for real items without inventing fake institutional pricing
export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'item-1',
    name: 'Niguiri de Salmão Trufado com Raspas de Siciliano',
    japaneseName: 'トリュフサーモン握り',
    category: 'sashimi-niguiri',
    description: 'Barriga de salmão maçaricada delicadamente, azeite de trufas brancas, flor de sal e raspas de limão siciliano.',
    highlight: true,
    tag: 'Chef',
    dietary: ['Crudo', 'Sem Glúten'],
    pairing: 'Harmoniza com Saquê Junmai Daiginjo ou Espumante Brut',
    image: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=800&q=85'
  },
  {
    id: 'item-2',
    name: 'Carpaccio de Polvo com Ponzu e Crispy de Alho-Poró',
    japaneseName: '蛸のカルパッチョ',
    category: 'entradas',
    description: 'Lâminas ultrafinas de polvo cozido em baixa temperatura, emulsão de ponzu artesanal, gotas de azeite defumado e alho-poró crocante.',
    highlight: true,
    tag: 'Sazonal',
    dietary: ['Frutos do Mar'],
    pairing: 'Harmoniza com Vinho Branco Sauvignon Blanc',
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=85'
  },
  {
    id: 'item-3',
    name: 'Combinado DOM Contemporâneo (32 peças)',
    japaneseName: 'ドム特選盛り合わせ',
    category: 'combinados',
    description: 'Seleção impecável de sashimis nobres, niguiris especiais com foie gras e trufas, uramakis autorais e dyo maçaricado.',
    highlight: true,
    tag: 'Exclusivo',
    dietary: ['Seleção do Sushiman'],
    pairing: 'Ideal para duas pessoas · Harmoniza com Vinho Rosé ou Pinot Noir',
    image: 'https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=800&q=85'
  },
  {
    id: 'item-4',
    name: 'Niguiri de Vieira Canavieiras Selada',
    japaneseName: '帆立握り',
    category: 'sashimi-niguiri',
    description: 'Vieira fresca massada no maçarico, manteiga clarificada de shissô e toque sutil de ovas de massago.',
    highlight: false,
    tag: 'Chef',
    dietary: ['Frutos do Mar'],
    pairing: 'Harmoniza com Chardonnay amadeirado',
    image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=85'
  },
  {
    id: 'item-5',
    name: 'Black Angus ao Glaze de Missô e Wasabi Fresco',
    japaneseName: '和牛味噌焼き',
    category: 'quentes-robata',
    description: 'Corte nobre grelhado na brasa ao ponto exato, redução laqueada de missô doce, cogumelos eryngii e raiz de wasabi fresca ralada na hora.',
    highlight: true,
    tag: 'Chef',
    dietary: ['Carne Nobre', 'Grelhado na Brasa'],
    pairing: 'Harmoniza com Syrah encorpado ou Cabernet Franc',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=85'
  },
  {
    id: 'item-6',
    name: 'Tartar de Atum com Gema de Codorna Curada no Shoyu',
    japaneseName: 'マグロタルタル',
    category: 'entradas',
    description: 'Atum fresco cortado na ponta da faca, azeite de gergelim tostado, cebolinha, crocante de arroz e gema curada por 12 horas.',
    highlight: false,
    tag: 'Crudo',
    dietary: ['Sem Glúten'],
    pairing: 'Harmoniza com Cerveja Artesanal Japonesa ou Drink Autoral',
    image: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=85'
  },
  {
    id: 'item-7',
    name: 'Uramaki Ebi Spicy com Massago e Salmão Selado',
    japaneseName: 'スパイシー海老巻き',
    category: 'destaques',
    description: 'Camarão empanado crocante envolto em arroz temperado, coberto com lâminas de salmão massaricado e calda spicy.',
    highlight: false,
    tag: 'Novo',
    dietary: ['Frutos do Mar'],
    pairing: 'Harmoniza com Gin Tônica Botânica',
    image: 'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?auto=format&fit=crop&w=800&q=85'
  },
  {
    id: 'item-8',
    name: 'Tokyo Smoke Negroni (Autoral DOM)',
    japaneseName: 'スモークネグローニ',
    category: 'coquetelaria',
    description: 'Gin infuso com chá verde Sencha, vermute rosso italiano, Campari, infusão de casca de yuzu e defumação em madeira de macieira.',
    highlight: true,
    tag: 'Exclusivo',
    dietary: ['Coquetel Autoral'],
    pairing: 'Aperitivo perfeito para iniciar a experiência noturna',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=85'
  },
  {
    id: 'item-9',
    name: 'Kyoto Matcha Fondant com Sorbet de Yuzu',
    japaneseName: '抹茶フォンダン',
    category: 'destaques',
    description: 'Bolo quente de chocolate branco com chá verde ceremonial de Uji, coração cremoso e sorbet cítrico de yuzu artesanal.',
    highlight: false,
    tag: 'Sazonal',
    dietary: ['Sobremesa Autoral'],
    pairing: 'Harmoniza com Vinho de Sobremesa ou Chá Hojicha',
    image: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=800&q=85'
  }
];

export const PHILOSOPHY_PILLARS = [
  {
    number: '01',
    kanji: '技',
    title: 'Precisão e Maestria',
    subtitle: 'Waza (Arte do Corte)',
    text: 'Cada corte de sashimi e moldagem de niguiri respeita a textura, a temperatura das mãos e a anatomia da peça. Sem atalhos, apenas rigor e estética silenciosa.'
  },
  {
    number: '02',
    kanji: '旬',
    title: 'Frescor Sazonal',
    subtitle: 'Shun (O Momento Ideal)',
    text: 'A prioridade absoluta é o frescor dos peixes e insumos selecionados rigorosamente para garantir a pureza do sabor limpo e untuoso.'
  },
  {
    number: '03',
    kanji: '空',
    title: 'Luz, Sombra e Matéria',
    subtitle: 'Kûkan (Espaço & Atmosfera)',
    text: 'Arquitetura que acolhe a noite com madeiras escuras, iluminação pontual âmbar e acústica pensada para conversas memoráveis e encontros íntimos no Parque Tamandaré.'
  }
];
