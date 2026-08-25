"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { useAuth } from "@/contexts/auth-context";
import { useSonnerToast } from "@/hooks/use-sonner-toast";
import { ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { statusColors, statusLabels, type Order } from "@/lib/orders-data";
import {
  deleteMyAccount,
  getMyAddress,
  getMyAccount,
  getMyPhone,
  updateMyAccount,
  updateMyPassword,
} from "@/services/account-service";
import { listCustomerOrders } from "@/services/orders-service";

interface AccountFormState {
  nome: string;
  email: string;
  telefone: string;
  cep: string;
  rua: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  estado: string;
}

const EMPTY_FORM: AccountFormState = {
  nome: "",
  email: "",
  telefone: "",
  cep: "",
  rua: "",
  numero: "",
  complemento: "",
  bairro: "",
  cidade: "",
  estado: "",
};

export default function ContaPage() {
  const router = useRouter();
  const {
    token,
    user,
    isAuthenticated,
    isBootstrapping,
    refreshUser,
    signOut,
  } = useAuth();
  const { toastSuccess, toastError, toastWarning } = useSonnerToast();
  const userId = typeof user?.id === "number" ? user.id : undefined;

  const [form, setForm] = useState<AccountFormState>(EMPTY_FORM);
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");

  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);

  const loadAccountData = useCallback(async () => {
    if (!token) {
      return;
    }

    setIsLoadingProfile(true);

    try {
      const [profile, phone, address] = await Promise.all([
        getMyAccount(token),
        getMyPhone(token),
        getMyAddress(token),
      ]);

      setForm({
        nome: profile.nome || "",
        email: profile.email || "",
        telefone: phone || profile.telefone || "",
        cep: address?.cep || profile.endereco?.cep || "",
        rua: address?.rua || profile.endereco?.rua || "",
        numero: address?.numero || profile.endereco?.numero || "",
        complemento:
          address?.complemento || profile.endereco?.complemento || "",
        bairro: address?.bairro || profile.endereco?.bairro || "",
        cidade: address?.cidade || profile.endereco?.cidade || "",
        estado: address?.estado || profile.endereco?.estado || "",
      });
    } catch (error) {
      if (error instanceof ApiError && [401, 403].includes(error.status)) {
        signOut();
        return;
      }
    } finally {
      setIsLoadingProfile(false);
    }
  }, [signOut, token]);

  const loadRecentOrders = useCallback(async () => {
    if (!token || typeof userId !== "number") {
      return;
    }

    setIsLoadingOrders(true);

    try {
      const orders = await listCustomerOrders(userId, token);
      setRecentOrders(orders.slice(0, 3));
    } catch (error) {
      if (error instanceof ApiError && [401, 403].includes(error.status)) {
        signOut();
        return;
      }
    } finally {
      setIsLoadingOrders(false);
    }
  }, [signOut, token, userId]);

  useEffect(() => {
    if (isBootstrapping) {
      return;
    }

    if (!isAuthenticated || !token) {
      return;
    }

    void loadAccountData();
  }, [isAuthenticated, isBootstrapping, loadAccountData]);

  useEffect(() => {
    if (
      isBootstrapping ||
      !isAuthenticated ||
      !token ||
      typeof userId !== "number"
    ) {
      return;
    }

    void loadRecentOrders();
  }, [isAuthenticated, isBootstrapping, loadRecentOrders]);

  const requiredFields = useMemo(
    () => [
      form.nome,
      form.email,
      form.telefone,
      form.cep,
      form.rua,
      form.numero,
      form.complemento,
      form.bairro,
      form.cidade,
      form.estado,
    ],
    [form],
  );

  const updateField = (field: keyof AccountFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const addressSummary = useMemo(() => {
    const parts = [
      form.rua,
      form.numero,
      form.complemento,
      form.bairro,
      form.cidade,
      form.estado,
      form.cep,
    ]
      .map((part) => part.trim())
      .filter(Boolean);

    return parts.length > 0 ? parts.join(" • ") : "Endereco nao informado";
  }, [form]);

  const formatOrderDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const formatPrice = (value: number) =>
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);

  const handleSaveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token) {
      return;
    }

    if (requiredFields.some((value) => value.trim().length === 0)) {
      toastWarning(
        "Campos incompletos",
        "Preencha todos os campos obrigatórios",
      );
      return;
    }

    setIsSavingProfile(true);

    try {
      await updateMyAccount(token, {
        nome: form.nome.trim(),
        email: form.email.trim(),
        telefone: form.telefone.trim(),
        endereco: {
          cep: form.cep.trim(),
          rua: form.rua.trim(),
          numero: form.numero.trim(),
          complemento: form.complemento.trim(),
          bairro: form.bairro.trim(),
          cidade: form.cidade.trim(),
          estado: form.estado.trim(),
        },
      });

      await refreshUser();
      toastSuccess("Perfil atualizado!", "Seus dados foram salvos com sucesso");
    } catch (error) {
      toastError(
        "Erro",
        error instanceof Error
          ? error.message
          : "Não foi possível atualizar sua conta",
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token) {
      return;
    }

    if (novaSenha.trim().length < 8) {
      toastError("Senha fraca", "A nova senha deve ter no mínimo 8 caracteres");
      return;
    }

    if (novaSenha !== confirmarSenha) {
      toastError("Senhas não conferem", "Verifique a confirmação da senha");
      return;
    }

    setIsSavingPassword(true);
    try {
      await updateMyPassword(token, novaSenha);
      setNovaSenha("");
      setConfirmarSenha("");
      toastSuccess(
        "Senha alterada!",
        "Sua nova senha foi definida com sucesso",
      );
    } catch (error) {
      toastError(
        "Erro",
        error instanceof Error
          ? error.message
          : "Não foi possível atualizar a senha",
      );
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!token) {
      return;
    }

    const confirmed = window.confirm(
      "Deseja realmente excluir sua conta? Esta ação não pode ser desfeita.",
    );
    if (!confirmed) {
      return;
    }

    setIsDeletingAccount(true);
    try {
      await deleteMyAccount(token);
      toastSuccess("Conta deletada", "Sua conta foi removida com sucesso");
      signOut();
      router.push("/");
    } catch (error) {
      toastError(
        "Erro",
        error instanceof Error
          ? error.message
          : "Não foi possível remover a conta",
      );
    } finally {
      setIsDeletingAccount(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Header />

      <main className="flex-1">
        <section className="bg-[#000000] py-10 text-white">
          <div className="container mx-auto px-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#FFC107]">
              Minha conta
            </p>
            <h1 className="mt-2 text-3xl font-bold">Gerenciar conta</h1>
            <p className="mt-2 text-sm text-gray-400">
              Atualize seus dados, endereco e seguranca da conta.
            </p>
          </div>
        </section>

        <section className="container mx-auto space-y-6 px-4 py-8 md:py-10">
          {!isAuthenticated && !isBootstrapping && (
            <div className="rounded-[1.75rem] border border-amber-200 bg-amber-50 p-5 text-amber-800">
              <p>Voce precisa entrar para gerenciar sua conta.</p>
              <Link
                href="/login?next=/conta"
                className="mt-3 inline-block font-semibold underline"
              >
                Ir para login
              </Link>
            </div>
          )}

          {isAuthenticated && (
            <>
              <section className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-3xl border border-[#EEEEEE] bg-white p-5 shadow-sm">
                  <p className="text-xs uppercase tracking-[0.18em] text-gray-400">
                    Nome
                  </p>
                  <p className="mt-2 text-lg font-semibold text-[#212121]">
                    {form.nome || "Carregando..."}
                  </p>
                </div>
                <div className="rounded-3xl border border-[#EEEEEE] bg-white p-5 shadow-sm">
                  <p className="text-xs uppercase tracking-[0.18em] text-gray-400">
                    Email
                  </p>
                  <p className="mt-2 text-lg font-semibold text-[#212121] break-all">
                    {form.email || "Carregando..."}
                  </p>
                </div>
                <div className="rounded-3xl border border-[#EEEEEE] bg-white p-5 shadow-sm">
                  <p className="text-xs uppercase tracking-[0.18em] text-gray-400">
                    Telefone
                  </p>
                  <p className="mt-2 text-lg font-semibold text-[#212121]">
                    {form.telefone || "Sem telefone"}
                  </p>
                </div>
              </section>

              <section className="rounded-[1.75rem] border border-[#EEEEEE] bg-white p-5 shadow-sm sm:p-6">
                <p className="text-xs uppercase tracking-[0.18em] text-gray-400">
                  Endereco atual
                </p>
                <p className="mt-2 text-sm text-[#212121]">{addressSummary}</p>
              </section>

              <section className="rounded-[1.75rem] border border-[#EEEEEE] bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-[#212121]">
                      Pedidos recentes
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Ultimas compras sincronizadas direto do backend.
                    </p>
                  </div>
                  <Button
                    asChild
                    variant="outline"
                    className="border-[#1A1A1A] bg-white text-[#1A1A1A] hover:bg-[#F5F5F5]"
                  >
                    <Link href="/meus-pedidos">Ver todos os pedidos</Link>
                  </Button>
                </div>

                {isLoadingOrders ? (
                  <div className="mt-4 rounded-2xl border border-dashed border-[#E6E6E6] p-5 text-sm text-gray-500">
                    Carregando pedidos recentes...
                  </div>
                ) : recentOrders.length === 0 ? (
                  <div className="mt-4 rounded-2xl border border-dashed border-[#E6E6E6] p-5 text-sm text-gray-500">
                    Nenhum pedido recente encontrado.
                  </div>
                ) : (
                  <div className="mt-4 grid gap-4 lg:grid-cols-3">
                    {recentOrders.map((order) => (
                      <article
                        key={order.id}
                        className="rounded-2xl border border-[#EEEEEE] p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs uppercase tracking-[0.16em] text-gray-400">
                              Pedido
                            </p>
                            <p className="mt-1 font-semibold text-[#212121]">
                              {order.id}
                            </p>
                          </div>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColors[order.status]}`}
                          >
                            {statusLabels[order.status]}
                          </span>
                        </div>

                        <div className="mt-4 space-y-2 text-sm text-gray-600">
                          <p>{formatOrderDate(order.createdAt)}</p>
                          <p>{order.items.length} item(s)</p>
                          <p className="font-semibold text-[#212121]">
                            {formatPrice(order.total)}
                          </p>
                        </div>

                        <Button
                          asChild
                          variant="outline"
                          className="mt-4 w-full border-[#1A1A1A] bg-white text-[#1A1A1A] hover:bg-[#F5F5F5]"
                        >
                          <Link href="/meus-pedidos">Abrir detalhes</Link>
                        </Button>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <form
                onSubmit={handleSaveProfile}
                className="rounded-[1.75rem] border border-[#EEEEEE] bg-white p-5 shadow-sm sm:p-6"
              >
                <h2 className="text-lg font-semibold text-[#212121]">
                  Dados pessoais e endereco
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Os dados abaixo sao carregados diretamente do backend e podem
                  ser ajustados aqui.
                </p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="nome">Nome</Label>
                    <Input
                      id="nome"
                      value={form.nome}
                      onChange={(event) =>
                        updateField("nome", event.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={(event) =>
                        updateField("email", event.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="telefone">Telefone</Label>
                    <Input
                      id="telefone"
                      value={form.telefone}
                      onChange={(event) =>
                        updateField("telefone", event.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cep">CEP</Label>
                    <Input
                      id="cep"
                      value={form.cep}
                      onChange={(event) =>
                        updateField("cep", event.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="rua">Rua</Label>
                    <Input
                      id="rua"
                      value={form.rua}
                      onChange={(event) =>
                        updateField("rua", event.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="numero">Numero</Label>
                    <Input
                      id="numero"
                      value={form.numero}
                      onChange={(event) =>
                        updateField("numero", event.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="complemento">Complemento</Label>
                    <Input
                      id="complemento"
                      value={form.complemento}
                      onChange={(event) =>
                        updateField("complemento", event.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bairro">Bairro</Label>
                    <Input
                      id="bairro"
                      value={form.bairro}
                      onChange={(event) =>
                        updateField("bairro", event.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cidade">Cidade</Label>
                    <Input
                      id="cidade"
                      value={form.cidade}
                      onChange={(event) =>
                        updateField("cidade", event.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="estado">Estado</Label>
                    <Input
                      id="estado"
                      value={form.estado}
                      onChange={(event) =>
                        updateField("estado", event.target.value)
                      }
                      required
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="mt-6 bg-[#FFC107] font-semibold text-black hover:bg-[#FFA000]"
                  disabled={isSavingProfile || isLoadingProfile}
                >
                  {isSavingProfile ? "Salvando..." : "Salvar dados"}
                </Button>
              </form>

              <form
                onSubmit={handleChangePassword}
                className="rounded-[1.75rem] border border-[#EEEEEE] bg-white p-5 shadow-sm sm:p-6"
              >
                <h2 className="text-lg font-semibold text-[#212121]">
                  Seguranca
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Altere sua senha de acesso.
                </p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="novaSenha">Nova senha</Label>
                    <Input
                      id="novaSenha"
                      type="password"
                      value={novaSenha}
                      onChange={(event) => setNovaSenha(event.target.value)}
                      minLength={8}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmarSenha">Confirmar nova senha</Label>
                    <Input
                      id="confirmarSenha"
                      type="password"
                      value={confirmarSenha}
                      onChange={(event) =>
                        setConfirmarSenha(event.target.value)
                      }
                      minLength={8}
                      required
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="outline"
                  className="mt-6 border-[#1A1A1A] bg-white text-[#1A1A1A] hover:bg-[#F5F5F5]"
                  disabled={isSavingPassword}
                >
                  {isSavingPassword ? "Atualizando..." : "Atualizar senha"}
                </Button>
              </form>

              <section className="rounded-[1.75rem] border border-red-200 bg-red-50 p-5 shadow-sm sm:p-6">
                <h2 className="text-lg font-semibold text-red-800">
                  Zona de risco
                </h2>
                <p className="mt-1 text-sm text-red-700">
                  A exclusao da conta remove seus dados de acesso.
                </p>

                <Button
                  type="button"
                  variant="destructive"
                  className="mt-6"
                  disabled={isDeletingAccount}
                  onClick={() => void handleDeleteAccount()}
                >
                  {isDeletingAccount
                    ? "Removendo conta..."
                    : "Excluir minha conta"}
                </Button>
              </section>
            </>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
