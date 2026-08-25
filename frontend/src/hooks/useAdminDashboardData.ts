import {
  CheckoutAbandonoEtapaDTO,
  fetchAbandonoCheckout,
  fetchProdutosMaisVistos,
  fetchRecorrenciaDetalhada,
  fetchRupturas,
  ProdutoMaisVistoDTO,
  RecorrenciaDetalhadaDTO,
  RupturaDTO,
} from "@/services/admin-metrics-service";

import { fetchAllOrders, PedidoDTO } from "@/services/admin-orders-service";

import { useEffect, useState } from "react";

export function useAdminDashboardData(
  token?: string,
  isAuthenticated?: boolean
) {
  const [produtos, setProdutos] = useState<ProdutoMaisVistoDTO[]>([]);
  const [abandono, setAbandono] = useState<CheckoutAbandonoEtapaDTO[]>([]);
  const [recorrencia, setRecorrencia] =
    useState<RecorrenciaDetalhadaDTO | null>(null);
  const [orders, setOrders] = useState<PedidoDTO[]>([]);
  const [rupturas, setRupturas] = useState<RupturaDTO[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !isAuthenticated) {
      setError("Usuário não autenticado");
      return;
    }

    async function load() {
      try {
        setLoading(true);
        setError(null);

        const [p, a, r, o, ru] = await Promise.all([
          fetchProdutosMaisVistos(token!, 10),
          fetchAbandonoCheckout(token!),
          fetchRecorrenciaDetalhada(token!),
          fetchAllOrders(token!),
          fetchRupturas(token!),
        ]);

        setProdutos(p);
        setAbandono(a);
        setRecorrencia(r);
        setOrders(o);
        setRupturas(ru);
      } catch (err) {
        setError("Erro ao carregar dashboard");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [token, isAuthenticated]);

  return {
    produtos,
    abandono,
    recorrencia,
    orders,
    rupturas,
    loading,
    error,
  };
}