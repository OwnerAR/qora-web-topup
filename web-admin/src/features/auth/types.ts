export type AdminUser = {
  id: string;
  email: string;
  role: "super_admin" | "finance" | "support";
};