export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  description: string;
  image: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
}

export interface CartItem extends Product {
  quantity: number;
}
