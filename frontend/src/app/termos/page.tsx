import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import Link from "next/link";

export default function TermosPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Header />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-[#000000] py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl">
              <span className="inline-flex rounded-full border border-[#FFC107]/35 bg-[#FFC107]/12 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#FFC107] mb-4">
                Documentos
              </span>
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
                Termos de <span className="text-[#FFC107]">Uso</span>
              </h1>
              <p className="text-xl text-gray-300">
                Leia nossos termos e condições de uso da plataforma MP Fitness
                Store.
              </p>
            </div>
          </div>
        </section>

        {/* Terms Content */}
        <section className="container mx-auto px-4 py-16 md:py-20">
          <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-[#EEEEEE] p-8">
            <h2 className="text-2xl font-bold text-[#212121] mb-4">
              1. Aceitação dos Termos
            </h2>
            <p className="text-[#616161] mb-6">
              Ao acessar e utilizar o site da MP Fitness Store, você concorda
              com estes Termos de Uso. Se você não concordar com alguma parte
              destes termos, por favor, não utilize nosso site.
            </p>

            <h2 className="text-2xl font-bold text-[#212121] mb-4">
              2. Descrição do Serviço
            </h2>
            <p className="text-[#616161] mb-6">
              A MP Fitness Store oferece um catálogo online de produtos
              esportivos, incluindo roupas, calçados e acessórios para fitness.
              Somos um varejista de e-commerce que facilita a compra e entrega
              de produtos.
            </p>

            <h2 className="text-2xl font-bold text-[#212121] mb-4">
              3. Direitos de Propriedade Intelectual
            </h2>
            <p className="text-[#616161] mb-6">
              Todo o conteúdo presente no site da MP Fitness Store, incluindo
              textos, imagens, logotipos, ícones, código e software, é
              propriedade intelectual da MP Fitness ou de seus fornecedores e
              está protegido por leis de direitos autorais.
            </p>

            <h2 className="text-2xl font-bold text-[#212121] mb-4">
              4. Restrições de Uso
            </h2>
            <p className="text-[#616161] mb-6">Você se compromete a não:</p>
            <ul className="list-disc list-inside text-[#616161] mb-6 space-y-2">
              <li>
                Reproduzir, distribuir ou transmitir conteúdo sem autorização
              </li>
              <li>Modificar, adaptar ou criar trabalhos derivados do site</li>
              <li>
                Remover avisos de direitos autorais ou propriedade intelectual
              </li>
              <li>Usar o site para fins ilegais ou prejudiciais</li>
              <li>Comprometer a segurança ou funcionalidade do site</li>
              <li>Tentar acessar partes restritas do site sem autorização</li>
            </ul>

            <h2 className="text-2xl font-bold text-[#212121] mb-4">
              5. Contas de Usuário
            </h2>
            <p className="text-[#616161] mb-6">
              Para realizar compras no site, você pode criar uma conta
              fornecendo informações pessoais. Você é responsável por manter a
              confidencialidade de sua senha e por todas as atividades
              realizadas em sua conta.
            </p>

            <h2 className="text-2xl font-bold text-[#212121] mb-4">
              6. Pedidos e Pagamento
            </h2>
            <p className="text-[#616161] mb-6">
              Todos os pedidos estão sujeitos a aceitação. O pagamento deve ser
              realizado através dos métodos disponibilizados no site. Os preços
              estão em reais (BRL).
            </p>

            <h2 className="text-2xl font-bold text-[#212121] mb-4">
              7. Entrega
            </h2>
            <p className="text-[#616161] mb-6">
              Os prazos de entrega são estimativas. Os riscos da mercadoria são
              transferidos para você a partir da saída para entrega.
            </p>

            <h2 className="text-2xl font-bold text-[#212121] mb-4">
              8. Política de Devolução
            </h2>
            <p className="text-[#616161] mb-6">
              Produtos podem ser devolvidos dentro de 7 dias após recebimento,
              em perfeito estado, sem uso e com embalagem original.
            </p>

            <h2 className="text-2xl font-bold text-[#212121] mb-4">
              9. Contato
            </h2>
            <p className="text-[#616161]">
              Para dúvidas, entre em contato via{" "}
              <Link
                href="/contato"
                className="text-[#FFA000] hover:text-[#FFC107]"
              >
                nossa página de contato
              </Link>
              , WhatsApp (37) 98849-3019 ou gabrielsilvaferreira2604@gmail.com.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
