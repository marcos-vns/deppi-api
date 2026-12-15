import { z } from "zod";

export const publicRegistrationSchema = z.object({
  name: z.string({ error: "Nome é obrigatório" }).trim().min(3).max(100),
  email: z.email({ error: "E-mail inválido" }).toLowerCase(),
  password: z.string({ error: "Senha é obrigatória" }).min(8),
});

export type PublicRegistrationDto = z.infer<typeof publicRegistrationSchema>;
