export const CITIES = [
  "Dakar",
  "Pikine / Guédiawaye",
  "Rufisque",
  "Thiès",
  "Saint-Louis",
  "Autre ville",
] as const;

export type PaymentMethod = "cod" | "wave" | "orange_money";

export const PAYMENT_OPTIONS: {
  value: PaymentMethod;
  label: string;
  description: string;
  enabled: boolean;
}[] = [
  {
    value: "cod",
    label: "Paiement à la livraison",
    description: "Vous payez en espèces à la réception de votre commande.",
    enabled: true,
  },
  {
    value: "wave",
    label: "Wave",
    description: "Bientôt disponible.",
    enabled: false,
  },
  {
    value: "orange_money",
    label: "Orange Money",
    description: "Bientôt disponible.",
    enabled: false,
  },
];

export function isEnabledPaymentMethod(value: unknown): value is PaymentMethod {
  return PAYMENT_OPTIONS.some((o) => o.value === value && o.enabled);
}

export type CustomerInfo = {
  fullName: string;
  phone: string;
  city: string;
  address: string;
  notes: string;
};

export type CustomerErrors = Partial<Record<keyof CustomerInfo, string>>;

/**
 * Renvoie le numéro sénégalais à 9 chiffres (ex. 771234567),
 * ou null s'il est invalide. Accepte +221, 00221, espaces, points, tirets.
 */
export function normalizePhone(input: string): string | null {
  let digits = input.replace(/[\s.\-()]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("221") && digits.length === 12) digits = digits.slice(3);
  return /^(33|7[05678])\d{7}$/.test(digits) ? digits : null;
}

/** Nettoie un objet inconnu (corps de requête) en CustomerInfo. */
export function parseCustomer(raw: unknown): CustomerInfo {
  const record =
    typeof raw === "object" && raw !== null
      ? (raw as Record<string, unknown>)
      : {};
  const text = (value: unknown) =>
    typeof value === "string" ? value.trim() : "";

  return {
    fullName: text(record.fullName),
    phone: text(record.phone),
    city: text(record.city),
    address: text(record.address),
    notes: text(record.notes),
  };
}

export function validateCustomer(customer: CustomerInfo): CustomerErrors {
  const errors: CustomerErrors = {};

  if (customer.fullName.length < 3) {
    errors.fullName = "Veuillez saisir votre nom complet.";
  } else if (customer.fullName.length > 100) {
    errors.fullName = "Le nom est trop long.";
  }

  if (!normalizePhone(customer.phone)) {
    errors.phone = "Numéro invalide. Exemple : 77 123 45 67.";
  }

  if (!(CITIES as readonly string[]).includes(customer.city)) {
    errors.city = "Veuillez choisir votre ville.";
  }

  if (customer.address.length < 5) {
    errors.address = "Indiquez votre quartier et une adresse précise.";
  } else if (customer.address.length > 200) {
    errors.address = "L'adresse est trop longue.";
  }

  if (customer.notes.length > 300) {
    errors.notes = "Maximum 300 caractères.";
  }

  return errors;
}