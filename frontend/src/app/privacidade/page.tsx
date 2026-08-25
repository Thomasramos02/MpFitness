import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export default function PrivacidadePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Header />
      <main className="flex-1">
        <section className="bg-[#000000] text-white py-12">
          <div className="container mx-auto px-4">
            <p className="text-sm uppercase tracking-[0.2em] text-[#FFC107]">
              Proteção de dados
            </p>
            <h1 className="mt-4 text-4xl font-bold">Política de Privacidade</h1>
            <p className="mt-4 text-gray-300">
              Última atualização: Maio de 2026
            </p>
          </div>
        </section>

        <section className="container mx-auto px-4 py-16 max-w-4xl">
          <div className="space-y-12">
            {/* Introdução */}
            <div>
              <h2 className="text-2xl font-bold text-[#212121] mb-4">
                1. Introdução
              </h2>
              <p className="text-[#616161] leading-relaxed">
                A MPFitness Store ("nós", "nosso" ou "nos") está comprometida em
                proteger sua privacidade. Esta Política de Privacidade explica
                como coletamos, usamos, divulgamos e salvaguardamos suas
                informações quando você visita nosso site e utiliza nossos
                serviços de comércio eletrônico.
              </p>
            </div>

            {/* Coleta de Dados */}
            <div>
              <h2 className="text-2xl font-bold text-[#212121] mb-4">
                2. Informações que Coletamos
              </h2>
              <p className="text-[#616161] leading-relaxed mb-4">
                Coletamos informações de várias formas:
              </p>
              <ul className="space-y-3 text-[#616161]">
                <li className="flex gap-3">
                  <span className="text-[#FFC107] font-bold">•</span>
                  <span>
                    <strong>Informações de Cadastro:</strong> Nome, e-mail,
                    telefone, CPF e endereço quando você cria uma conta.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="text-[#FFC107] font-bold">•</span>
                  <span>
                    <strong>Informações de Transação:</strong> Dados de
                    pagamento, histórico de compras e informações de entrega.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="text-[#FFC107] font-bold">•</span>
                  <span>
                    <strong>Dados de Navegação:</strong> Cookies, endereço IP,
                    tipo de dispositivo, páginas visitadas e horários de acesso.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="text-[#FFC107] font-bold">•</span>
                  <span>
                    <strong>Dados de Comunicação:</strong> Mensagens de contato,
                    feedback e participação em promoções.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="text-[#FFC107] font-bold">•</span>
                  <span>
                    <strong>Dados de Autenticação OAuth:</strong> Quando você
                    faz login com Google, coletamos nome, e-mail e foto de
                    perfil.
                  </span>
                </li>
              </ul>
            </div>

            {/* Uso de Dados */}
            <div>
              <h2 className="text-2xl font-bold text-[#212121] mb-4">
                3. Como Usamos Suas Informações
              </h2>
              <p className="text-[#616161] leading-relaxed mb-4">
                Utilizamos as informações coletadas para:
              </p>
              <ul className="space-y-2 text-[#616161] ml-4">
                <li className="flex gap-2">
                  <span>✓</span>
                  <span>Processar pedidos e pagamentos</span>
                </li>
                <li className="flex gap-2">
                  <span>✓</span>
                  <span>
                    Enviar confirmações de compra e atualizações de entrega
                  </span>
                </li>
                <li className="flex gap-2">
                  <span>✓</span>
                  <span>
                    Melhorar nossos serviços e personalizar sua experiência
                  </span>
                </li>
                <li className="flex gap-2">
                  <span>✓</span>
                  <span>
                    Enviar comunicações de marketing (com seu consentimento)
                  </span>
                </li>
                <li className="flex gap-2">
                  <span>✓</span>
                  <span>Detectar e prevenir fraudes</span>
                </li>
                <li className="flex gap-2">
                  <span>✓</span>
                  <span>Cumprir obrigações legais e regulamentares</span>
                </li>
              </ul>
            </div>

            {/* Segurança */}
            <div>
              <h2 className="text-2xl font-bold text-[#212121] mb-4">
                4. Segurança de Dados
              </h2>
              <p className="text-[#616161] leading-relaxed">
                Implementamos medidas de segurança técnicas, administrativas e
                físicas para proteger suas informações pessoais contra acesso
                não autorizado, alteração, divulgação ou destruição. Usamos
                criptografia SSL/TLS para proteger dados em trânsito e
                armazenamos dados sensíveis em servidores seguros. No entanto,
                nenhum método de transmissão pela Internet é 100% seguro.
              </p>
            </div>

            {/* Cookies */}
            <div>
              <h2 className="text-2xl font-bold text-[#212121] mb-4">
                5. Cookies e Tecnologias Similares
              </h2>
              <p className="text-[#616161] leading-relaxed mb-4">
                Usamos cookies para melhorar sua experiência de navegação,
                manter sua sessão ativa e analisar o tráfego do site. Você pode
                controlar ou recusar cookies através das configurações do seu
                navegador. A recusa de cookies pode afetar a funcionalidade de
                alguns recursos do site.
              </p>
              <p className="text-[#616161] leading-relaxed text-sm">
                Tipos de cookies utilizados: cookies de sessão, cookies de
                preferência, cookies de análise (Google Analytics) e cookies de
                publicidade.
              </p>
            </div>

            {/* Compartilhamento */}
            <div>
              <h2 className="text-2xl font-bold text-[#212121] mb-4">
                6. Compartilhamento de Dados
              </h2>
              <p className="text-[#616161] leading-relaxed mb-4">
                Podemos compartilhar suas informações com:
              </p>
              <ul className="space-y-2 text-[#616161] ml-4">
                <li className="flex gap-2">
                  <span>→</span>
                  <span>
                    <strong>Prestadores de Serviço:</strong> Provedores de
                    pagamento, empresas de logística e análise de dados
                  </span>
                </li>
                <li className="flex gap-2">
                  <span>→</span>
                  <span>
                    <strong>Parceiros Comerciais:</strong> Para fins de
                    marketing condicional
                  </span>
                </li>
                <li className="flex gap-2">
                  <span>→</span>
                  <span>
                    <strong>Autoridades Legais:</strong> Quando requerido por
                    lei ou para proteger direitos
                  </span>
                </li>
              </ul>
              <p className="text-[#616161] leading-relaxed mt-4 text-sm">
                Não vendemos suas informações pessoais a terceiros sem seu
                consentimento explícito.
              </p>
            </div>

            {/* Direitos do Usuário */}
            <div>
              <h2 className="text-2xl font-bold text-[#212121] mb-4">
                7. Seus Direitos
              </h2>
              <p className="text-[#616161] leading-relaxed mb-4">
                Conforme a Lei Geral de Proteção de Dados (LGPD), você tem
                direito a:
              </p>
              <ul className="space-y-2 text-[#616161] ml-4">
                <li className="flex gap-2">
                  <span>→</span>
                  <span>Acessar seus dados pessoais</span>
                </li>
                <li className="flex gap-2">
                  <span>→</span>
                  <span>Corrigir informações inexatas ou incompletas</span>
                </li>
                <li className="flex gap-2">
                  <span>→</span>
                  <span>Solicitar a exclusão de seus dados</span>
                </li>
                <li className="flex gap-2">
                  <span>→</span>
                  <span>Revogar consentimento para processamento de dados</span>
                </li>
                <li className="flex gap-2">
                  <span>→</span>
                  <span>Receber seus dados em formato portável</span>
                </li>
              </ul>
              <p className="text-[#616161] leading-relaxed mt-4 text-sm">
                Para exercer esses direitos, contate-nos através do e-mail ou
                formulário de contato.
              </p>
            </div>

            {/* Retenção de Dados */}
            <div>
              <h2 className="text-2xl font-bold text-[#212121] mb-4">
                8. Retenção de Dados
              </h2>
              <p className="text-[#616161] leading-relaxed">
                Retemos suas informações pessoais pelo tempo necessário para
                fornecer nossos serviços e cumprir obrigações legais. Dados de
                transação são mantidos por no mínimo 5 anos conforme legislação
                fiscal. Você pode solicitar a exclusão de seus dados a qualquer
                momento, sujeito a exceções legais.
              </p>
            </div>

            {/* Links Externos */}
            <div>
              <h2 className="text-2xl font-bold text-[#212121] mb-4">
                9. Links para Sites Externos
              </h2>
              <p className="text-[#616161] leading-relaxed">
                Nosso site pode conter links para sites de terceiros. Não somos
                responsáveis pelas práticas de privacidade desses sites.
                Recomendamos revisar as políticas de privacidade de qualquer
                site externo antes de fornecer informações pessoais.
              </p>
            </div>

            {/* Crianças */}
            <div>
              <h2 className="text-2xl font-bold text-[#212121] mb-4">
                10. Proteção de Menores
              </h2>
              <p className="text-[#616161] leading-relaxed">
                Nossa plataforma não é direcionada a menores de 18 anos. Não
                coletamos intencionalmente informações pessoais de crianças. Se
                descobrirmos que coletamos dados de menores, tomaremos medidas
                para deletar essas informações imediatamente.
              </p>
            </div>

            {/* Alterações */}
            <div>
              <h2 className="text-2xl font-bold text-[#212121] mb-4">
                11. Alterações a Esta Política
              </h2>
              <p className="text-[#616161] leading-relaxed">
                Podemos atualizar esta Política de Privacidade periodicamente.
                Alterações significativas serão comunicadas por e-mail ou aviso
                destacado no site. Seu uso continuado da plataforma após as
                alterações significa aceitação dos novos termos.
              </p>
            </div>

            {/* Contato */}
            <div className="bg-[#FFC107]/10 border border-[#FFC107]/30 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-[#212121] mb-4">
                12. Entre em Contato
              </h2>
              <p className="text-[#616161] leading-relaxed mb-4">
                Se tiver dúvidas ou preocupações sobre esta Política de
                Privacidade, entre em contato conosco:
              </p>
              <div className="space-y-2 text-[#616161]">
                <p>
                  <strong>Email:</strong> gabrielsilvaferreira2604@gmail.com
                </p>
                <p>
                  <strong>Telefone:</strong> (37) 98849-3019
                </p>
                <p>
                  <strong>Endereço:</strong> Rua Alipio Bahia, 7, Loja 3, Bairro
                  Chapadao, Pitangui - MG
                </p>
                <p className="text-sm mt-4">
                  Responderemos a solicitações dentro de 15 dias úteis.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
