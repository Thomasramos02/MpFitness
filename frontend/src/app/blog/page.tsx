import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export default function BlogPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Header />
      <main className="flex-1">
        <section className="container mx-auto px-4 py-16">
          <p className="text-sm uppercase tracking-[0.2em] text-[#FFA000]">Blog</p>
          <h1 className="mt-4 text-4xl font-bold text-[#212121]">Conteudo em construcao</h1>
          <p className="mt-4 max-w-3xl text-[#616161]">
            A rota do blog foi reservada para evitar links quebrados. O conteudo pode ser
            implementado depois sem alterar o menu.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
