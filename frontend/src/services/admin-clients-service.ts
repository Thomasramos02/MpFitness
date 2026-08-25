import { apiFetch } from "@/lib/api";

export interface ClienteDTO {
  id: number;
  nome: string;
  email: string;
  telefone?: string;
  role?: "ADMIN" | "CLIENTE" | string;
  endereco?: {
    rua: string;
    numero: string;
    complemento?: string;
    bairro: string;
    cidade: string;
    estado: string;
    cep: string;
  };
}

export async function fetchAllClients(token: string): Promise<ClienteDTO[]> {
  return apiFetch<ClienteDTO[]>("/api/admin/metricas/clientes", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
}
