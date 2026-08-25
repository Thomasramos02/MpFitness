"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail, Send } from "lucide-react";
import { ApiError } from "@/lib/api";
import { forgotPassword } from "@/services/auth-service";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function EsqueciSenhaPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setIsLoading(true);

    try {
      await forgotPassword(email.trim());
      setMessage(
        "Enviamos um link de redefinição para o seu email. Verifique também a caixa de spam.",
      );
    } catch (submitError) {
      if (submitError instanceof ApiError) {
        setError(submitError.message);
      } else {
        setError("Nao foi possivel enviar o link. Tente novamente.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5]">
      <Header />
      <main className="container mx-auto px-4 py-14">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[28px] border border-[#EEEEEE] bg-white shadow-[0_24px_80px_rgba(0,0,0,0.08)] lg:grid-cols-[1.05fr_0.95fr]">
          <section className="flex flex-col justify-between bg-[linear-gradient(145deg,#111111_0%,#000000_62%,#2A2A2A_100%)] p-8 text-white md:p-10">
            <div>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 text-sm text-[#FFC107] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                Voltar para login
              </Link>

              <p className="mt-8 text-xs font-semibold uppercase tracking-[0.24em] text-[#FFC107]">
                Recuperar senha
              </p>
              <h1 className="mt-3 max-w-md text-4xl font-bold leading-tight md:text-5xl">
                Reponha o acesso em poucos passos.
              </h1>
              <p className="mt-4 max-w-lg text-white/70">
                Você receberá um link seguro por email para criar uma nova senha
                e voltar a entrar na sua conta.
              </p>
            </div>

            <div className="mt-10 grid gap-4 text-sm text-white/75 md:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[#FFC107]">1</p>
                <p className="mt-2">Informe o email cadastrado</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[#FFC107]">2</p>
                <p className="mt-2">Abra o link recebido no email</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[#FFC107]">3</p>
                <p className="mt-2">Cadastre a nova senha</p>
              </div>
            </div>
          </section>

          <section className="p-8 md:p-10">
            <div className="mx-auto max-w-md">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF8E1] text-[#FFA000]">
                <Mail className="h-6 w-6" />
              </div>

              <h2 className="mt-6 text-3xl font-bold text-[#212121]">
                Esqueci minha senha
              </h2>
              <p className="mt-3 text-[#616161]">
                Digite seu email abaixo e enviaremos o link para redefinir sua
                senha.
              </p>

              {error && (
                <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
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
                  <Label htmlFor="forgot-email">Email</Label>
                  <Input
                    id="forgot-email"
                    type="email"
                    placeholder="seu@email.com"
                    className="h-12"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="h-12 w-full bg-[#FFC107] text-black hover:bg-[#FFA000]"
                  disabled={isLoading}
                >
                  {isLoading ? "Enviando..." : "Enviar link de recuperação"}
                  <Send className="ml-2 h-4 w-4" />
                </Button>
              </form>

              <p className="mt-8 text-sm text-[#616161]">
                Lembrou da senha?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[#FFA000] hover:underline"
                >
                  Entrar agora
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
