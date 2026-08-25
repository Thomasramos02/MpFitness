"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  ShieldAlert,
} from "lucide-react";
import { ApiError } from "@/lib/api";
import { resetPassword } from "@/services/auth-service";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function RedefinirSenhaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = useMemo(() => searchParams.get("token") ?? "", [searchParams]);

  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [showNovaSenha, setShowNovaSenha] = useState(false);
  const [showConfirmacao, setShowConfirmacao] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setError("Token ausente. Abra o link enviado para o seu email.");
    } else {
      setError(null);
    }
  }, [token]);

  const canSubmit =
    token && novaSenha.trim().length >= 8 && novaSenha === confirmarSenha;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);
    setError(null);

    if (!token) {
      setError("Token ausente. Abra o link enviado para o seu email.");
      return;
    }

    if (novaSenha.trim().length < 8) {
      setError("A nova senha deve ter no minimo 8 caracteres.");
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setError("As senhas nao conferem.");
      return;
    }

    setIsLoading(true);

    try {
      await resetPassword(token, novaSenha.trim());
      setMessage("Senha atualizada com sucesso. Você pode entrar novamente.");
      setNovaSenha("");
      setConfirmarSenha("");
      setTimeout(() => {
        router.push("/login");
      }, 1600);
    } catch (submitError) {
      if (submitError instanceof ApiError) {
        setError(submitError.message);
      } else {
        setError("Nao foi possivel atualizar a senha. Tente novamente.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5]">
      <Header />
      <main className="container mx-auto px-4 py-14">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-4xl border border-[#EEEEEE] bg-white shadow-[0_24px_80px_rgba(0,0,0,0.08)] lg:grid-cols-[0.95fr_1.05fr]">
          <section className="relative hidden overflow-hidden bg-[linear-gradient(145deg,#000000_0%,#1A1A1A_55%,#2B2B2B_100%)] p-8 text-white lg:flex lg:flex-col lg:justify-between md:p-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,193,7,0.24),transparent_30%)]" />
            <div className="relative z-10">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 text-sm text-[#FFC107] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                Voltar para login
              </Link>

              <p className="mt-8 text-xs font-semibold uppercase tracking-[0.24em] text-[#FFC107]">
                Nova senha
              </p>
              <h1 className="mt-3 max-w-lg text-4xl font-bold leading-tight md:text-5xl">
                Crie uma nova senha com segurança.
              </h1>
              <p className="mt-4 max-w-lg text-white/70">
                O link recebido por email possui validade curta. Depois de
                confirmar, sua senha antiga deixa de valer.
              </p>
            </div>

            <div className="relative z-10 grid gap-4 text-sm text-white/75 md:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[#FFC107]">Seguro</p>
                <p className="mt-2">Token com expiração limitada.</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[#FFC107]">Rápido</p>
                <p className="mt-2">Troca de senha em poucos segundos.</p>
              </div>
            </div>
          </section>

          <section className="p-8 md:p-10">
            <div className="mx-auto max-w-md">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF8E1] text-[#FFA000]">
                <Lock className="h-6 w-6" />
              </div>

              <h2 className="mt-6 text-3xl font-bold text-[#212121]">
                Redefinir senha
              </h2>
              <p className="mt-3 text-[#616161]">
                Informe a nova senha para concluir o processo de recuperação.
              </p>

              {error && (
                <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  <div className="flex items-start gap-3">
                    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
                    <p>{error}</p>
                  </div>
                </div>
              )}

              {message && (
                <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                    <p>{message}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="nova-senha">Nova senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="nova-senha"
                      type={showNovaSenha ? "text" : "password"}
                      placeholder="Mínimo de 8 caracteres"
                      className="h-12 pl-10 pr-10"
                      value={novaSenha}
                      onChange={(event) => setNovaSenha(event.target.value)}
                      required
                      minLength={8}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNovaSenha((current) => !current)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showNovaSenha ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmar-senha">Confirmar nova senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="confirmar-senha"
                      type={showConfirmacao ? "text" : "password"}
                      placeholder="Repita a senha"
                      className="h-12 pl-10 pr-10"
                      value={confirmarSenha}
                      onChange={(event) =>
                        setConfirmarSenha(event.target.value)
                      }
                      required
                      minLength={8}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmacao((current) => !current)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showConfirmacao ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="h-12 w-full bg-[#FFC107] font-semibold text-black hover:bg-[#FFA000]"
                  disabled={isLoading || !canSubmit}
                >
                  {isLoading ? "Atualizando..." : "Salvar nova senha"}
                </Button>
              </form>

              <p className="mt-8 text-sm text-[#616161]">
                Precisa solicitar outro link?{" "}
                <Link
                  href="/esqueci-senha"
                  className="font-semibold text-[#FFA000] hover:underline"
                >
                  Enviar novamente
                </Link>
              </p>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function RedefinirSenhaPage() {
  return (
    <Suspense fallback={null}>
      <RedefinirSenhaContent />
    </Suspense>
  );
}
