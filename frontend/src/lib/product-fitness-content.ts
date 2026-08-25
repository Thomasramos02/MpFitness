import type { Product } from "@/lib/products-data"

export interface NutritionRow {
  label: string
  value: string
}

export interface FaqItem {
  question: string
  answer: string
}

export interface ProductFitnessContent {
  ingredients: string[]
  usage: string[]
  goals: string[]
  certifications: string[]
  nutritionTable: NutritionRow[]
  faqs: FaqItem[]
  deliveryEta: string
  recurringEligible: boolean
  recurringOptions: string[]
  layoutType: "performance" | "simplified"
}

const defaultFaqs: FaqItem[] = [
  {
    question: "Quando verei resultado com uso continuo?",
    answer:
      "Resultados variam por rotina, dieta e treino. Em geral, os primeiros ganhos de performance aparecem entre 2 e 6 semanas de uso consistente.",
  },
  {
    question: "Posso combinar com outros suplementos?",
    answer:
      "Sim, na maioria dos casos. Recomendamos avaliar objetivos e, se necessario, consultar nutricionista para ajustar dosagens.",
  },
  {
    question: "Como armazenar o produto?",
    answer:
      "Mantenha em local seco, fresco, protegido de luz e com tampa bem fechada para preservar qualidade.",
  },
]

function suplementoContent(product: Product): ProductFitnessContent {
  const isCreatina = product.subcategory.toLowerCase().includes("creatina")
  const isPreTreino = product.subcategory.toLowerCase().includes("pre")
  const isProteina = product.subcategory.toLowerCase().includes("prote")

  const nutritionTable: NutritionRow[] = isCreatina
    ? [
        { label: "Porcao", value: "3 g" },
        { label: "Creatina Monohidratada", value: "3000 mg" },
        { label: "Calorias", value: "0 kcal" },
        { label: "Carboidratos", value: "0 g" },
        { label: "Proteinas", value: "0 g" },
      ]
    : isPreTreino
      ? [
          { label: "Porcao", value: "10 g" },
          { label: "Cafeina", value: "200 mg" },
          { label: "Beta-Alanina", value: "2000 mg" },
          { label: "Arginina", value: "1000 mg" },
          { label: "Calorias", value: "24 kcal" },
        ]
      : [
          { label: "Porcao", value: "30 g" },
          { label: "Proteina", value: isProteina ? "24 g" : "12 g" },
          { label: "Carboidratos", value: "4 g" },
          { label: "Gorduras Totais", value: "2 g" },
          { label: "Sodio", value: "80 mg" },
        ]

  return {
    ingredients: isCreatina
      ? ["Creatina monohidratada", "Antiaglomerante", "Sem acucar"]
      : isPreTreino
        ? ["Cafeina anidra", "Beta-alanina", "Arginina", "Taurina", "Vitaminas do complexo B"]
        : ["Proteina concentrada/isolada", "Aromatizante natural", "Cacau em po", "Edulcorante"],
    usage: isPreTreino
      ? [
          "Diluir 1 scoop em 200 ml de agua.",
          "Consumir 20 a 30 minutos antes do treino.",
          "Nao exceder 1 porcao por dia sem orientacao profissional.",
        ]
      : [
          "Diluir 1 porcao em agua ou bebida de preferencia.",
          "Consumir apos o treino ou conforme objetivo nutricional.",
          "Use diariamente para melhor resultado de consistencia.",
        ],
    goals: isCreatina
      ? ["Forca", "Potencia", "Ganho de massa"]
      : isPreTreino
        ? ["Performance", "Foco", "Resistencia"]
        : ["Recuperacao", "Hipertrofia", "Manutencao muscular"],
    certifications: ["Boas praticas de fabricacao", "Lote rastreavel", "Controle microbiologico"],
    nutritionTable,
    faqs: defaultFaqs,
    deliveryEta: "Capitais: 1 a 3 dias uteis | Interior: 3 a 7 dias uteis",
    recurringEligible: true,
    recurringOptions: [
      "A cada 15 dias (5% off)",
      "A cada 30 dias (10% off)",
      "A cada 45 dias (7% off)",
    ],
    layoutType: "performance",
  }
}

function apparelContent(): ProductFitnessContent {
  return {
    ingredients: ["Tecido tecnico respiravel", "Poliamida", "Elastano"],
    usage: [
      "Ideal para treinos de media e alta intensidade.",
      "Lavar em agua fria e secar a sombra.",
      "Nao usar alvejante para preservar elasticidade.",
    ],
    goals: ["Conforto", "Mobilidade", "Controle termico"],
    certifications: ["Costura reforcada", "Teste de elasticidade", "Acabamento antiatrito"],
    nutritionTable: [
      { label: "Respirabilidade", value: "Alta" },
      { label: "Compressao", value: "Media" },
      { label: "Elasticidade", value: "Alta" },
      { label: "Secagem", value: "Rapida" },
      { label: "Protecao UV", value: "UPF 30+" },
    ],
    faqs: [
      {
        question: "A modelagem e justa?",
        answer: "Sim, com ajuste para treino. Consulte a tabela de medidas para melhor encaixe.",
      },
      {
        question: "Posso usar em corrida e musculacao?",
        answer: "Sim. O tecido foi pensado para diferentes modalidades com boa ventilacao.",
      },
      {
        question: "Desbota com lavagem frequente?",
        answer: "Nao, quando seguidas as instrucoes de lavagem da etiqueta.",
      },
    ],
    deliveryEta: "Capitais: 2 a 4 dias uteis | Interior: 4 a 8 dias uteis",
    recurringEligible: false,
    recurringOptions: [],
    layoutType: "performance",
  }
}

function shoesContent(): ProductFitnessContent {
  return {
    ingredients: ["Cabedal respiravel", "Entressola com amortecimento", "Solado antiderrapante"],
    usage: [
      "Ajuste bem os cadarcos para estabilidade.",
      "Use meia tecnica para evitar atrito.",
      "Substitua o tenis ao notar perda de amortecimento.",
    ],
    goals: ["Estabilidade", "Amortecimento", "Performance"],
    certifications: ["Teste de abrasao", "Teste de tracao", "Controle de qualidade por lote"],
    nutritionTable: [
      { label: "Drop", value: "8 mm" },
      { label: "Peso medio", value: "290 g" },
      { label: "Amortecimento", value: "Alto" },
      { label: "Estabilidade lateral", value: "Alta" },
      { label: "Indicacao", value: "Treino funcional e corrida" },
    ],
    faqs: [
      {
        question: "Serve para corrida e academia?",
        answer: "Sim, o modelo foi projetado para uso misto com foco em estabilidade.",
      },
      {
        question: "Como escolher tamanho?",
        answer: "Use sua numeracao habitual e confira a tabela da marca para ajuste fino.",
      },
      {
        question: "Pode lavar na maquina?",
        answer: "Recomendamos limpeza manual para maior durabilidade da estrutura.",
      },
    ],
    deliveryEta: "Capitais: 2 a 4 dias uteis | Interior: 4 a 8 dias uteis",
    recurringEligible: false,
    recurringOptions: [],
    layoutType: "performance",
  }
}

function equipmentContent(): ProductFitnessContent {
  return {
    ingredients: ["Aco carbono de alta resistencia", "Revestimento emborrachado", "Pintura eletrostatica"],
    usage: [
      "Verifique o aperto de parafusos regularmente.",
      "Utilize em superficie plana e estavel.",
      "Limpe o suor apos o uso para evitar oxidacao.",
    ],
    goals: ["Ganho de forca", "Hipertrofia", "Treino em casa"],
    certifications: ["Carga testada em laboratorio", "Design ergonomico", "Durabilidade profissional"],
    nutritionTable: [
      { label: "Material", value: "Aco reforcado" },
      { label: "Acabamento", value: "Premium" },
      { label: "Garantia", value: "1 ano contra defeitos" },
      { label: "Uso", value: "Residencial e Profissional" },
    ],
    faqs: [
      {
        question: "O material e resistente a impacto?",
        answer: "Sim, projetado para suportar o uso intenso em treinos de musculacao e funcional.",
      },
      {
        question: "Precisa de montagem?",
        answer: "A maioria dos nossos equipamentos ja vem montada ou com kit simples de instalacao.",
      },
    ],
    deliveryEta: "Capitais: 5 a 10 dias uteis (Frete Especial)",
    recurringEligible: false,
    recurringOptions: [],
    layoutType: "simplified",
  }
}

function generalContent(): ProductFitnessContent {
  return {
    ingredients: ["Material de alta qualidade", "Design exclusivo MPFitness", "Tecnologia de ponta"],
    usage: [
      "Utilize de acordo com as recomendacoes do fabricante.",
      "Mantenha em local seguro quando nao estiver em uso.",
    ],
    goals: ["Estilo de vida saudavel", "Praticidade", "Qualidade"],
    certifications: ["Padrao de qualidade MPFitness", "Garantia de satisfacao"],
    nutritionTable: [
      { label: "Categoria", value: "Fitness Premium" },
      { label: "Qualidade", value: "Testada" },
      { label: "Suporte", value: "24/7 via WhatsApp" },
    ],
    faqs: [
      {
        question: "O produto tem garantia?",
        answer: "Todos os nossos produtos possuem garantia de 90 dias contra defeitos de fabricacao.",
      },
    ],
    deliveryEta: "Consulte o prazo para sua regiao no checkout.",
    recurringEligible: false,
    recurringOptions: [],
    layoutType: "simplified",
  }
}

export function getProductFitnessContent(product: Product): ProductFitnessContent {
  if (product.category === "suplementos") {
    return suplementoContent(product)
  }

  if (product.category === "calcados-esportivos") {
    return shoesContent()
  }

  if (product.category === "roupas-academia") {
    return apparelContent()
  }

  if (product.category === "equipamentos") {
    return equipmentContent()
  }

  return generalContent()
}

export function getComparableProducts(product: Product, allProducts: Product[]): Product[] {
  return allProducts
    .filter((item) => item.id !== product.id && item.category === product.category)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 3)
}
