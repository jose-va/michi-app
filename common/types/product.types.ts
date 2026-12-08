export type Product = {
  id?: string;
  name: string;
  japaneseName: string;
  description: string;
  mainCategory: string;
  category: string;
  allergens: string[];
  position?: number;
  pieces: number;
  price: number;
  status?: boolean;
  featured?: boolean | null;
  vegan?: boolean | null;
};

export type Page<Product> = {
  content: Product[];
  totalPages: number;
  number: number;
}
