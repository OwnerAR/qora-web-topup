export type SKU = {
  id: string;
  game_id: string;
  code: string;
  name: string;
  price_minor: number;
  currency: string;
  supplier_product_id?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};