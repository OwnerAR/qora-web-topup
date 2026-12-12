export type OrderListItem = {
  id: string;
  public_id: string;
  status: string;
  member_email?: string;
  total_minor: number;
  currency: string;
  created_at: string;
  updated_at: string;
};