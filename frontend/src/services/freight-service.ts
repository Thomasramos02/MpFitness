/**
 * Service to handle zone-based freight calculation.
 */

export interface FreightOption {
  nome: string;
  preco: number;
  prazo: number;
}

export interface FreightResult {
  opcoes: FreightOption[];
  gratis: boolean;
  fallback: boolean;
}

/**
 * Calculates shipping cost based on region (zone) and free shipping threshold.
 */
export async function calcularFrete(
  subtotal: number,
  itemsCount: number,
  cepDestino: string
): Promise<FreightResult> {
  const cleanCEP = cepDestino.replace(/\D/g, "");

  if (!/^\d{8}$/.test(cleanCEP)) {
    throw new Error("CEP inválido");
  }

  // 1. Rule: Free Shipping (Threshold R$ 200,00)
  if (subtotal >= 200) {
    return {
      opcoes: [{ nome: "Frete Grátis", preco: 0, prazo: 5 }],
      gratis: true,
      fallback: false,
    };
  }

  // 2. Zone-based calculation (mirroring backend logic)
  const regionChar = cleanCEP.charAt(0);
  const zones: Record<string, number> = {
    '0': 30.00, // Norte
    '1': 25.00, // Nordeste
    '2': 20.00, // Rio de Janeiro
    '3': 18.00, // Minas Gerais
    '4': 12.00, // São Paulo
    '8': 22.00, // Paraná/Santa Catarina
    '9': 25.00  // Rio Grande do Sul
  };

  const basePrice = zones[regionChar] ?? 30.00;
  const price = basePrice + (2.50 * itemsCount);

  return {
    opcoes: [{ nome: "Envio Padrão", preco: price, prazo: 7 }],
    gratis: false,
    fallback: false,
  };
}
