"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { ApiError } from "@/lib/api";
import { getApiBaseUrl } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import { useSonnerToast } from "@/hooks/use-sonner-toast";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const { signIn, isAuthenticated, isBootstrapping } = useAuth();
  const { toastSuccess, toastError } = useSonnerToast();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (!isBootstrapping && isAuthenticated) {
      router.replace("/");
    }
    if (typeof window == "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (token) {
      localStorage.setItem("mpfitness.auth.token", token);
      document.cookie = `mpfitness_token=${token}; path=/; Secure; SameSite=Strict`;
      router.replace("/");
    }
  }, [isAuthenticated, isBootstrapping, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await signIn({ email, senha });
      toastSuccess("Bem-vindo!", "Login realizado com sucesso");
      const nextPath =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("next") || "/"
          : "/";
      router.push(nextPath);
    } catch (submitError) {
      if (submitError instanceof ApiError) {
        switch (submitError.status) {
          case 401:
            toastError(
              "Erro de autenticação",
              "Senha incorreta. Tente novamente.",
            );
            break;
          case 404:
            toastError(
              "E-mail não encontrado",
              "Verifique o e-mail e tente novamente.",
            );
            break;
          case 422:
            toastError("Dados inválidos", "E-mail ou senha inválidos.");
            break;
          default:
            toastError("Erro", submitError.message);
        }
      } else {
        toastError(
          "Erro de autenticação",
          "Não foi possível autenticar. Tente novamente.",
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] lg:grid lg:grid-cols-[0.95fr_1.05fr]">
      <div className="flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md rounded-4xl border border-[#EEEEEE] bg-white p-8 shadow-[0_24px_60px_rgba(0,0,0,0.08)] md:p-10">
          <Link href="/" className="mb-8 inline-block">
            <span className="text-2xl font-bold tracking-tight">
              MP<span className="text-[#FFC107]">Fitness Store</span>
            </span>
          </Link>

          <h1 className="mb-2 text-3xl font-bold">Bem-vindo de volta</h1>
          <p className="mb-8 text-gray-500">
            Entre na sua conta para continuar comprando
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  className="h-12 pl-10"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Senha</Label>
                <Link
                  href="/esqueci-senha"
                  className="text-sm text-[#FFA000] hover:underline"
                >
                  Esqueceu a senha?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="********"
                  className="h-12 pl-10 pr-10"
                  value={senha}
                  onChange={(event) => setSenha(event.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox id="remember" />
              <label
                htmlFor="remember"
                className="cursor-pointer text-sm text-gray-600"
              >
                Manter conectado
              </label>
            </div>

            <Button
              type="submit"
              className="h-12 w-full bg-[#FFC107] font-semibold text-black hover:bg-[#FFA000]"
              disabled={isLoading}
            >
              {isLoading ? "Entrando..." : "Entrar"}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-white px-2 text-gray-500">
                  ou continue com
                </span>
              </div>
            </div>

            <div className="mt-6">
              <Button
                variant="outline"
                className="h-12 w-full justify-center border-[#E0E0E0] bg-white"
                onClick={() => {
                  const apiBaseUrl = getApiBaseUrl();
                  window.location.href = apiBaseUrl
                    ? `${apiBaseUrl}/oauth2/authorization/google`
                    : `/oauth2/authorization/google`;
                }}
              >
                <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Google
              </Button>
            </div>
          </div>

          <p className="mt-8 text-center text-sm text-gray-600">
            Nao tem uma conta?{" "}
            <Link
              href="/registro"
              className="font-semibold text-[#FFA000] hover:underline"
            >
              Criar conta
            </Link>
          </p>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-[#000000] lg:flex lg:items-center lg:justify-center lg:p-12">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,193,7,0.22),transparent_28%)]" />
        <div className="relative z-10 max-w-lg text-center">
          <div className="mx-auto mb-8 flex h-32 w-32 items-center justify-center rounded-full bg-[#FFC107]">
            <span className="text-5xl font-bold text-black">MP</span>
          </div>
          <h2 className="mb-4 text-3xl font-bold text-white">
            Impulsione sua jornada fitness
          </h2>
          <p className="text-gray-400">
            Acesse sua conta para aproveitar descontos exclusivos, acompanhar
            pedidos e finalizar compras com mais rapidez.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-3 text-left text-white">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-2xl font-bold text-[#FFC107]">12x</p>
              <p className="mt-1 text-sm text-gray-300">Sem juros</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-2xl font-bold text-[#FFC107]">Top</p>
              <p className="mt-1 text-sm text-gray-300">Produtos</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-2xl font-bold text-[#FFC107]">Rapido</p>
              <p className="mt-1 text-sm text-gray-300">Envio</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
