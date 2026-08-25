"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ShieldAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth-context"

export default function ForbiddenPage() {
  const { isAuthenticated, signOut } = useAuth()
  const router = useRouter()

  const handleSwitchAccount = () => {
    signOut()
    router.replace("/login")
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0F0F0F] px-6 py-16 text-white">
      <div className="w-full max-w-xl rounded-[32px] border border-white/10 bg-white/5 p-8 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur">
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFC107] text-black">
          <ShieldAlert className="h-8 w-8" />
        </div>

        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#FFC107]">Acesso restrito</p>
        <h1 className="mt-3 text-3xl font-bold">Voce nao tem permissao para acessar o painel admin</h1>
        <p className="mt-4 text-base text-gray-300">
          Esta area e exclusiva para contas com perfil <strong className="text-white">ADMIN</strong>.
          Se voce entrou com a conta errada, troque de usuario para continuar.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild className="bg-[#FFC107] text-black hover:bg-[#FFB300]">
            <Link href="/">Voltar para a loja</Link>
          </Button>

          {isAuthenticated ? (
            <Button
              type="button"
              variant="outline"
              onClick={handleSwitchAccount}
              className="border-white/15 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              Entrar com outra conta
            </Button>
          ) : (
            <Button
              asChild
              variant="outline"
              className="border-white/15 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="/login">Ir para o login</Link>
            </Button>
          )}
        </div>
      </div>
    </main>
  )
}
