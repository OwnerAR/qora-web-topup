import { z } from "zod";

export const gameFormSchema = z.object({
  slug: z
    .string()
    .min(1, "Slug wajib")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug: huruf kecil, angka, strip"),
  name: z.string().min(1, "Nama wajib"),
  is_active: z.boolean(),
});

export type GameFormValues = z.infer<typeof gameFormSchema>;