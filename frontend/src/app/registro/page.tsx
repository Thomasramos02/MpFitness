"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Lock, Mail, Phone, User } from "lucide-react";
import { ApiError } from "@/lib/api";
import { getStoredToken } from "@/lib/auth-storage";
import { useAuth } from "@/contexts/auth-context";
import { useSonnerToast } from "@/hooks/use-sonner-toast";
import { completeCustomerProfile } from "@/services/auth-service";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type RegisterStep = "conta" | "complemento";

export default function RegisterPage() {
  const { signIn, signUp, refreshUser, isAuthenticated, isBootstrapping } =
    useAuth();
  const { toastSuccess, toastError, toastWarning } = useSonnerToast();
  const [step, setStep] = useState<RegisterStep>("conta");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [nome, setNome] = useState("");
  const [sobrenome, setSobrenome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [cep, setCep] = useState("");
  const [rua, setRua] = useState("");
  const [numero, setNumero] = useState("");
  const [complemento, setComplemento] = useState("");
  const [bairro, setBairro] = useState("");
  const [cidade, setCidade] = useState("");
  const [estado, setEstado] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [aceitouTermos, setAceitouTermos] = useState(false);
  const [registeredData, setRegisteredData] = useState<{
    nomeCompleto: string;
    email: string;
    senha: string;
  } | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!isBootstrapping && isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthenticated, isBootstrapping, router]);

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!aceitouTermos) {
      toastWarning("Termos não aceitos", "Aceite os termos para continuar");
      return;
    }

    if (senha.length < 8) {
      toastError("Senha fraca", "A senha deve ter no mínimo 8 caracteres");
      return;
    }

    if (senha !== confirmarSenha) {
      toastError("Senhas não conferem", "Verifique a confirmação da senha");
      return;
    }

    setIsLoading(true);

    try {
      const nomeCompleto = `${nome} ${sobrenome}`.trim();
      await signUp({
        nome: nomeCompleto,
        email,
        senha,
      });
      toastSuccess("Conta criada!", "Próximo passo: completar seu perfil");
      setRegisteredData({ nomeCompleto, email, senha });
      setStep("complemento");
    } catch (submitError) {
      if (submitError instanceof ApiError) {
        toastError("Erro ao criar conta", submitError.message);
      } else {
        toastError("Erro", "Não foi possível criar sua conta. Tente novamente");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const finishWithoutAddress = async () => {
    if (!registeredData) {
      toastError("Erro", "Sessão de cadastro inválida. Tente novamente");
      return;
    }

    setIsLoading(true);

    try {
      await signIn({
        email: registeredData.email,
        senha: registeredData.senha,
      });
      toastSuccess("Bem-vindo!", "Cadastro finalizado com sucesso");
      router.push("/");
    } catch (submitError) {
      if (submitError instanceof ApiError) {
        toastError("Erro", submitError.message);
      } else {
        toastError("Erro", "Não foi possível finalizar seu cadastro");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const finishWithAddress = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!registeredData) {
      toastError("Erro", "Sessão de cadastro inválida. Tente novamente");
      return;
    }

    const addressFields = [
      telefone,
      cep,
      rua,
      numero,
      complemento,
      bairro,
      cidade,
      estado,
    ];
    if (addressFields.some((field) => field.trim().length === 0)) {
      toastWarning(
        "Campos incompletos",
        "Preencha todos os campos ou clique em pular",
      );
      return;
    }

    setIsLoading(true);

    try {
      await signIn({
        email: registeredData.email,
        senha: registeredData.senha,
      });
      const token = getStoredToken();

      if (!token) {
        throw new Error("Token ausente após login");
      }

      await completeCustomerProfile(token, {
        nome: registeredData.nomeCompleto,
        email: registeredData.email,
        telefone: telefone.trim(),
        endereco: {
          cep: cep.trim(),
          rua: rua.trim(),
          numero: numero.trim(),
          complemento: complemento.trim(),
          bairro: bairro.trim(),
          cidade: cidade.trim(),
          estado: estado.trim(),
        },
      });

      await refreshUser();
      toastSuccess("Cadastro completo!", "Bem-vindo à MPFitness");
      router.push("/");
    } catch (submitError) {
      if (submitError instanceof ApiError) {
        toastError("Erro", submitError.message);
      } else {
        toastError("Erro", "Não foi possível salvar os dados complementares");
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

          <h1 className="mb-2 text-3xl font-bold">Criar conta</h1>
          <p className="mb-8 text-gray-500">
            {step === "conta"
              ? "Etapa 1 de 2: dados de acesso"
              : "Etapa 2 de 2: contato e endereco (opcional agora)"}
          </p>

          {step === "conta" ? (
            <form onSubmit={handleCreateAccount} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Nome</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="firstName"
                      type="text"
                      placeholder="Seu nome"
                      className="h-12 pl-10"
                      value={nome}
                      onChange={(event) => setNome(event.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Sobrenome</Label>
                  <Input
                    id="lastName"
                    type="text"
                    placeholder="Seu sobrenome"
                    className="h-12"
                    value={sobrenome}
                    onChange={(event) => setSobrenome(event.target.value)}
                    required
                  />
                </div>
              </div>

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
                <Label htmlFor="password">Senha</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Minimo 8 caracteres"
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

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirmar senha</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirme sua senha"
                    className="h-12 pl-10 pr-10"
                    value={confirmarSenha}
                    onChange={(event) => setConfirmarSenha(event.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-start space-x-2">
                <Checkbox
                  id="terms"
                  className="mt-1"
                  checked={aceitouTermos}
                  onCheckedChange={(value) => setAceitouTermos(value === true)}
                />
                <label
                  htmlFor="terms"
                  className="cursor-pointer text-sm text-gray-600"
                >
                  Concordo com os{" "}
                  <Link
                    href="/termos"
                    className="text-[#FFA000] hover:underline"
                  >
                    Termos de Uso
                  </Link>{" "}
                  e{" "}
                  <Link
                    href="/privacidade"
                    className="text-[#FFA000] hover:underline"
                  >
                    Politica de Privacidade
                  </Link>
                </label>
              </div>

              <Button
                type="submit"
                className="h-12 w-full bg-[#FFC107] font-semibold text-black hover:bg-[#FFA000]"
                disabled={isLoading}
              >
                {isLoading ? "Criando conta..." : "Ir para etapa 2"}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </form>
          ) : (
            <form onSubmit={finishWithAddress} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="phone">Telefone</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="(11) 99999-9999"
                    className="h-12 pl-10"
                    value={telefone}
                    onChange={(event) => setTelefone(event.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cep">CEP</Label>
                  <Input
                    id="cep"
                    type="text"
                    placeholder="00000-000"
                    className="h-12"
                    value={cep}
                    onChange={(event) => setCep(event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="estado">Estado</Label>
                  <Input
                    id="estado"
                    type="text"
                    placeholder="SP"
                    className="h-12"
                    value={estado}
                    onChange={(event) => setEstado(event.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="rua">Rua</Label>
                <Input
                  id="rua"
                  type="text"
                  placeholder="Rua, avenida, etc"
                  className="h-12"
                  value={rua}
                  onChange={(event) => setRua(event.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="numero">Numero</Label>
                  <Input
                    id="numero"
                    type="text"
                    placeholder="123"
                    className="h-12"
                    value={numero}
                    onChange={(event) => setNumero(event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="complemento">Complemento</Label>
                  <Input
                    id="complemento"
                    type="text"
                    placeholder="Apto, bloco, etc"
                    className="h-12"
                    value={complemento}
                    onChange={(event) => setComplemento(event.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bairro">Bairro</Label>
                  <Input
                    id="bairro"
                    type="text"
                    placeholder="Seu bairro"
                    className="h-12"
                    value={bairro}
                    onChange={(event) => setBairro(event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cidade">Cidade</Label>
                  <Input
                    id="cidade"
                    type="text"
                    placeholder="Sua cidade"
                    className="h-12"
                    value={cidade}
                    onChange={(event) => setCidade(event.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="h-12 border-[#E0E0E0]"
                  onClick={() => void finishWithoutAddress()}
                  disabled={isLoading}
                >
                  Pular por agora
                </Button>
                <Button
                  type="submit"
                  className="h-12 bg-[#FFC107] font-semibold text-black hover:bg-[#FFA000]"
                  disabled={isLoading}
                >
                  {isLoading ? "Salvando..." : "Salvar e finalizar"}
                </Button>
              </div>

              <button
                type="button"
                onClick={() => setStep("conta")}
                className="w-full text-sm text-gray-500 hover:text-gray-700"
                disabled={isLoading}
              >
                Voltar para etapa 1
              </button>
            </form>
          )}

          <p className="mt-8 text-center text-sm text-gray-600">
            Ja tem uma conta?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#FFA000] hover:underline"
            >
              Entrar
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
            Junte-se a comunidade MP Fitness
          </h2>
          <p className="text-gray-400">
            Crie sua conta e complete seu perfil para agilizar checkout,
            entregas e pedidos.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-4 text-white">
            <div className="rounded-lg bg-[#1A1A1A] p-4">
              <div className="text-2xl font-bold text-[#FFC107]">2 Etapas</div>
              <div className="text-sm text-gray-400">Cadastro rapido</div>
            </div>
            <div className="rounded-lg bg-[#1A1A1A] p-4">
              <div className="text-2xl font-bold text-[#FFC107]">Opcional</div>
              <div className="text-sm text-gray-400">Endereco depois</div>
            </div>
            <div className="rounded-lg bg-[#1A1A1A] p-4">
              <div className="text-2xl font-bold text-[#FFC107]">Checkout</div>
              <div className="text-sm text-gray-400">Mais rapido</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
