"use client";

import { useState, useEffect } from "react";
import { Mail, Phone, MapPin, Users, Search, Filter } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useSonnerToast } from "@/hooks/use-sonner-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fetchAllClients, ClienteDTO } from "@/services/admin-clients-service";

export function AdminClientsPage() {
  const { token } = useAuth();
  const { toastError } = useSonnerToast();
  const [clients, setClients] = useState<ClienteDTO[]>([]);
  const [filteredClients, setFilteredClients] = useState<ClienteDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const loadClients = async () => {
      if (!token) {
        setError("Não autenticado");
        toastError("Erro", "Sessão expirada. Faça login novamente.");
        setLoading(false);
        return;
      }

      try {
        const data = await fetchAllClients(token);
        setClients(data);
        setFilteredClients(data);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Erro ao carregar clientes";
        setError(message);
        toastError("Erro ao carregar clientes", message);
      } finally {
        setLoading(false);
      }
    };

    loadClients();
  }, [token]);

  useEffect(() => {
    let filtered = clients;

    if (searchTerm) {
      filtered = filtered.filter(
        (client) =>
          client.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
          client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (client.telefone && client.telefone.includes(searchTerm)) ||
          (client.role &&
            client.role.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (client.endereco?.cidade &&
            client.endereco.cidade
              .toLowerCase()
              .includes(searchTerm.toLowerCase())) ||
          (client.endereco?.estado &&
            client.endereco.estado
              .toLowerCase()
              .includes(searchTerm.toLowerCase())),
      );
    }

    setFilteredClients(filtered);
  }, [searchTerm, clients]);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-black">Carregando clientes...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold text-black">Clientes</h1>
          <p className="mt-1 text-black/70">
            Gerencie e visualize todos os clientes cadastrados
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-lg border border-amber-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase text-black/60">
                  Total de Clientes
                </p>
                <p className="text-2xl font-bold text-black">
                  {clients.length}
                </p>
              </div>
              <Users className="h-8 w-8 text-amber-700 opacity-25" />
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase text-black/60">
                  Com Telefone
                </p>
                <p className="text-2xl font-bold text-black">
                  {clients.filter((c) => c.telefone).length}
                </p>
              </div>
              <Phone className="h-8 w-8 text-amber-700 opacity-25" />
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase text-black/60">
                  Com Endereço
                </p>
                <p className="text-2xl font-bold text-black">
                  {clients.filter((c) => c.endereco).length}
                </p>
              </div>
              <MapPin className="h-8 w-8 text-amber-700 opacity-25" />
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase text-black/60">
                  Administradores
                </p>
                <p className="text-2xl font-bold text-black">
                  {clients.filter((c) => c.role === "ADMIN").length}
                </p>
              </div>
              <Users className="h-8 w-8 text-amber-700 opacity-25" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-black/30" />
          <Input
            type="text"
            placeholder="Buscar por nome, email, telefone, perfil ou cidade..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border-amber-200 pl-10 text-black"
          />
        </div>
        <Button className="bg-amber-400 font-medium text-black hover:bg-amber-500">
          <Filter className="mr-2 h-4 w-4" />
          Filtros
        </Button>
      </div>

      {error ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm text-black">{error}</p>
        </div>
      ) : filteredClients.length === 0 ? (
        <div className="rounded-lg border border-amber-200 bg-white p-8 text-center">
          <Users className="mx-auto mb-2 h-12 w-12 text-amber-700/30" />
          <p className="text-black/60">Nenhum cliente encontrado</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-amber-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-amber-200 bg-amber-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-black">
                    Nome
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-black">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-black">
                    Perfil
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-black">
                    Telefone
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-black">
                    Cidade/Estado
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-100">
                {filteredClients.map((client) => (
                  <tr
                    key={client.id}
                    className="transition-colors hover:bg-amber-50/60"
                  >
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-black">
                          {client.nome}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-black/30" />
                        <span className="text-sm text-black">
                          {client.email}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          client.role === "ADMIN"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-amber-50 text-black"
                        }`}
                      >
                        {client.role === "ADMIN" ? "Admin" : "Cliente"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {client.telefone ? (
                          <>
                            <Phone className="h-4 w-4 text-black/30" />
                            <span className="text-sm text-black">
                              {client.telefone}
                            </span>
                          </>
                        ) : (
                          <span className="text-sm text-black/30">-</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {client.endereco ? (
                          <>
                            <MapPin className="h-4 w-4 text-black/30" />
                            <span className="text-sm text-black">
                              {client.endereco.cidade} -{" "}
                              {client.endereco.estado}
                            </span>
                          </>
                        ) : (
                          <span className="text-sm text-black/30">-</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
