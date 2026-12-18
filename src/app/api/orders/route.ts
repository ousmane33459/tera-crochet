import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { DELIVERY_FEE } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  isEnabledPaymentMethod,
  normalizePhone,
  parseCustomer,
  validateCustomer,
} from "@/lib/validations/order";

const MAX_LINES = 20;
const MAX_QUANTITY = 10;

type OrderLine = { slug: string; size: string; color: string; quantity: number };

type DbProduct = {
  id: string;
  slug: string;
  name: string;
  price: number;
  sizes: string[];
  colors: string[];
  stock: number | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function makeReference(): string {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  return `TC-${date}-${suffix}`;
}

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("Requête invalide.", 400);
  }
  if (!isRecord(body)) return fail("Requête invalide.", 400);

  // 1. Informations client
  const customer = parseCustomer(body.customer);
  const errors = validateCustomer(customer);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json(
      { error: "Veuillez corriger le formulaire.", errors },
      { status: 422 },
    );
  }
  const phone = normalizePhone(customer.phone);
  if (!phone) return fail("Numéro de téléphone invalide.", 422);

  // 2. Mode de paiement
  if (!isEnabledPaymentMethod(body.paymentMethod)) {
    return fail("Ce mode de paiement n'est pas disponible.", 400);
  }
  const paymentMethod = body.paymentMethod;

  // 3. Forme des lignes du panier
  const rawLines = body.lines;
  if (
    !Array.isArray(rawLines) ||
    rawLines.length === 0 ||
    rawLines.length > MAX_LINES
  ) {
    return fail("Panier invalide.", 400);
  }

  const lines: OrderLine[] = [];
  for (const raw of rawLines) {
    if (
      !isRecord(raw) ||
      typeof raw.slug !== "string" ||
      typeof raw.size !== "string" ||
      typeof raw.color !== "string" ||
      typeof raw.quantity !== "number" ||
      !Number.isInteger(raw.quantity) ||
      raw.quantity < 1 ||
      raw.quantity > MAX_QUANTITY
    ) {
      return fail("Panier invalide.", 400);
    }
    lines.push({
      slug: raw.slug,
      size: raw.size,
      color: raw.color,
      quantity: raw.quantity,
    });
  }

  // 4. Vérification dans la base : on ne fait JAMAIS confiance aux prix du navigateur
  const supabase = createAdminClient();
  const slugs = [...new Set(lines.map((l) => l.slug))];

  const { data: rows, error: productsError } = await supabase
    .from("products")
    .select("id, slug, name, price, sizes, colors, stock")
    .in("slug", slugs)
    .eq("is_active", true);

  if (productsError) {
    console.error("[orders] lecture des produits :", productsError);
    return fail("Erreur serveur. Veuillez réessayer dans un instant.", 500);
  }

  const catalog = new Map(
    ((rows ?? []) as DbProduct[]).map((p) => [p.slug, p]),
  );

  let subtotal = 0;
  const requested = new Map<string, number>();
  const items: {
    product: DbProduct;
    size: string;
    color: string;
    quantity: number;
    lineTotal: number;
  }[] = [];

  for (const line of lines) {
    const product = catalog.get(line.slug);
    if (
      !product ||
      !product.sizes.includes(line.size) ||
      !product.colors.includes(line.color)
    ) {
      return fail(
        "Un article de votre panier n'est plus disponible. Veuillez vérifier votre panier.",
        409,
      );
    }

    requested.set(product.slug, (requested.get(product.slug) ?? 0) + line.quantity);

    const lineTotal = product.price * line.quantity;
    subtotal += lineTotal;
    items.push({
      product,
      size: line.size,
      color: line.color,
      quantity: line.quantity,
      lineTotal,
    });
  }

  // 5. Stock (null = stock non suivi)
  for (const [slug, quantity] of requested) {
    const product = catalog.get(slug);
    if (product && product.stock !== null && quantity > product.stock) {
      return fail(
        `Stock insuffisant pour « ${product.name} » (disponible : ${product.stock}).`,
        409,
      );
    }
  }

  const delivery = DELIVERY_FEE;
  const total = subtotal + delivery;

  // 6. Le total affiché au client doit correspondre à celui de la base
  if (typeof body.expectedTotal === "number" && body.expectedTotal !== total) {
    return fail(
      "Certains prix ont changé depuis l'ajout au panier. Actualisez la page et vérifiez votre panier.",
      409,
    );
  }

  // 7. Enregistrement de la commande (référence unique, 3 essais)
  let orderId: string | null = null;
  let reference = "";

  for (let attempt = 0; attempt < 3 && !orderId; attempt++) {
    reference = makeReference();
    const { data, error } = await supabase
      .from("orders")
      .insert({
        reference,
        customer_name: customer.fullName,
        customer_phone: `+221${phone}`,
        city: customer.city,
        address: customer.address,
        notes: customer.notes,
        payment_method: paymentMethod,
        subtotal,
        delivery_fee: delivery,
        total,
      })
      .select("id")
      .single();

    if (!error && data) {
      orderId = data.id as string;
    } else if (error?.code !== "23505") {
      // 23505 = référence déjà prise : on réessaie. Toute autre erreur est fatale.
      console.error("[orders] insertion de la commande :", error);
      return fail("Impossible d'enregistrer la commande. Réessayez.", 500);
    }
  }

  if (!orderId) {
    return fail("Impossible d'enregistrer la commande. Réessayez.", 500);
  }

  const { error: itemsError } = await supabase.from("order_items").insert(
    items.map((item) => ({
      order_id: orderId,
      product_id: item.product.id,
      product_name: item.product.name,
      unit_price: item.product.price,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      line_total: item.lineTotal,
    })),
  );

  if (itemsError) {
    console.error("[orders] insertion des articles :", itemsError);
    // On annule la commande pour ne pas laisser une commande vide
    await supabase.from("orders").delete().eq("id", orderId);
    return fail("Impossible d'enregistrer la commande. Réessayez.", 500);
  }

  return NextResponse.json({
    reference,
    phone,
    subtotal,
    delivery,
    total,
    lines: items.map((item) => ({
      name: item.product.name,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      lineTotal: item.lineTotal,
    })),
  });
}