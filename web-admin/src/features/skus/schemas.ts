import { z } from "zod";

export const skuFormSchema = z.object({
  code: z.string().min(1, "Kode wajib"),
  name: z.string().min(1, "Nama wajib"),
  price_minor: z.number().int().min(0, "Harga tidak valid"),
  currency: z.string().length(3, "Currency 3 huruf"),
  supplier_product_id: z.string().optional(),
  is_active: z.boolean(),
});

export type SKUFormValues = z.infer<typeof skuFormSchema>;