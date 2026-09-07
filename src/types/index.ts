export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: string;
  image: string;
  category: string;
  featured: boolean;
  available: boolean;
  tags: string[];
  pairing?: string;
  dietary?: string[];
  japaneseName?: string;
  highlight?: boolean;
  tag?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  japaneseName?: string;
  category: string;
  description: string;
  price?: string;
  highlight?: boolean;
  tag?: string;
  dietary?: string[];
  pairing?: string;
  image: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  japaneseTitle?: string;
  description: string;
}

export interface FeaturedDish {
  id: string;
  title: string;
  japaneseTitle?: string;
  subtitle: string;
  description: string;
  image: string;
  tag: string;
  pairing: string;
}

export interface ScheduleDay {
  day: string;
  short: string;
  isOpen: boolean;
  openTime?: string;
  closeTime?: string;
  note?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  isConfirmed: boolean;
}

export interface ReservationFormData {
  name: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  experience?: string;
  notes?: string;
}

export interface AtmosphereSettings {
  intensity?: number;
  particleDensity?: number;
  parallaxStrength?: number;
  fogIntensity?: number;
  enableMouse?: boolean;
  enableParticles?: boolean;
}
