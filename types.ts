
export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  price: number;
  oldPrice?: number;
  category: string;
  imageUrl: string;
  isNew?: boolean;
  stock?: number;
}

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  title: string;
  subtitle: string;
  amount: number;
  time: string;
  date: string;
  category: string;
}

export interface Client {
  id: string;
  name: string;
  nit: string;
  phone: string;
  address: string;
  status: 'active' | 'debt' | 'blocked';
}

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  path: string;
}
