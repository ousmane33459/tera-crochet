import ExcelJS from "exceljs";
import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/admin";
import {
  PAYMENT_LABELS,
  STATUS_LABELS,
  isOrderStatus,
  type OrderItemRow,
  type OrderRow,
} from "@/lib/orders";

type OrderWithItems = OrderRow & { order_items: OrderItemRow[] };

const PAGE = 1000;
const HEADER_FILL = "FF754323";

function styleHeader(sheet: ExcelJS.Worksheet, columnCount: number) {
  const header = sheet.getRow(1);
  header.font = { bold: true, color: { argb: "FFFFFFFF" } };
  header.alignment = { vertical: "middle" };
  header.height = 22;
  header.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: HEADER_FILL },
  };
  sheet.views = [{ state: "frozen", ySplit: 1 }];
  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: columnCount },
  };
}

export async function GET(request: Request) {
  // Seuls les administrateurs peuvent télécharger les commandes
  const context = await getAdminContext();
  if (!context) {
    return new NextResponse("Non autorisé", { status: 401 });
  }
  const { supabase } = context;

  const statutParam = new URL(request.url).searchParams.get("statut");
  const status = isOrderStatus(statutParam) ? statutParam : null;

  // Lecture par blocs de 1000 pour ne jamais perdre de commandes
  const orders: OrderWithItems[] = [];
  for (let from = 0; ; from += PAGE) {
    let query = supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, from + PAGE - 1);

    if (status) query = query.eq("status", status);

    const { data, error } = await query;
    if (error) {
      console.error("[export] lecture des commandes :", error);
      return new NextResponse("Erreur lors de l'export.", { status: 500 });
    }

    const batch = (data ?? []) as OrderWithItems[];
    orders.push(...batch);
    if (batch.length < PAGE) break;
  }

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "TERA CROCHET";
  workbook.created = new Date();

  // Feuille 1 : une ligne par commande
  const ordersSheet = workbook.addWorksheet("Commandes");
  ordersSheet.columns = [
    { header: "Référence", key: "reference", width: 22 },
    { header: "Date", key: "date", width: 18, style: { numFmt: "dd/mm/yyyy hh:mm" } },
    { header: "Statut", key: "status", width: 14 },
    { header: "Client", key: "customer", width: 26 },
    { header: "Téléphone", key: "phone", width: 18 },
    { header: "Ville", key: "city", width: 20 },
    { header: "Adresse", key: "address", width: 38 },
    { header: "Précisions", key: "notes", width: 30 },
    { header: "Paiement", key: "payment", width: 18 },
    { header: "Sous-total (FCFA)", key: "subtotal", width: 18, style: { numFmt: "#,##0" } },
    { header: "Livraison (FCFA)", key: "delivery", width: 17, style: { numFmt: "#,##0" } },
    { header: "Total (FCFA)", key: "total", width: 15, style: { numFmt: "#,##0" } },
    { header: "Articles", key: "articles", width: 60 },
  ];
  styleHeader(ordersSheet, 13);

  // Feuille 2 : une ligne par article commandé
  const itemsSheet = workbook.addWorksheet("Articles");
  itemsSheet.columns = [
    { header: "Référence commande", key: "reference", width: 22 },
    { header: "Client", key: "customer", width: 26 },
    { header: "Produit", key: "product", width: 32 },
    { header: "Taille", key: "size", width: 10 },
    { header: "Couleur", key: "color", width: 12 },
    { header: "Quantité", key: "quantity", width: 10 },
    { header: "Prix unitaire (FCFA)", key: "unit", width: 20, style: { numFmt: "#,##0" } },
    { header: "Total ligne (FCFA)", key: "line", width: 18, style: { numFmt: "#,##0" } },
  ];
  styleHeader(itemsSheet, 8);

  for (const order of orders) {
    const items = order.order_items ?? [];

    ordersSheet.addRow({
      reference: order.reference,
      date: new Date(order.created_at),
      status: STATUS_LABELS[order.status] ?? order.status,
      customer: order.customer_name,
      phone: order.customer_phone,
      city: order.city,
      address: order.address,
      notes: order.notes,
      payment: PAYMENT_LABELS[order.payment_method] ?? order.payment_method,
      subtotal: order.subtotal,
      delivery: order.delivery_fee,
      total: order.total,
      articles: items
        .map((i) => `${i.product_name} (${i.size}, ${i.color}) ×${i.quantity}`)
        .join(" ; "),
    });

    for (const item of items) {
      itemsSheet.addRow({
        reference: order.reference,
        customer: order.customer_name,
        product: item.product_name,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
        unit: item.unit_price,
        line: item.line_total,
      });
    }
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const stamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(new Uint8Array(buffer as ArrayBuffer), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="commandes-tera-crochet-${stamp}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}