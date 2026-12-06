import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/types/database";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyOrderReceipt } from "@/lib/order-receipt";

export type OrderWithItems = Tables<"orders"> & { order_items: Tables<"order_items">[] };

export async function getOrderForConfirmation(orderNumber: string): Promise<OrderWithItems | null> {
  if (!/^ZN-\d{8}-\d{4}$/.test(orderNumber)) return null;
  const cookieStore = await cookies();
  const receipt = cookieStore.get(`order_receipt_${orderNumber}`)?.value;
  if (!verifyOrderReceipt(orderNumber, receipt, process.env.SUPABASE_SERVICE_ROLE_KEY ?? "")) {
    return getOrderByNumber(orderNumber);
  }
  const { data, error } = await createAdminClient()
    .from("orders")
    .select("*, order_items(*)")
    .eq("order_number", orderNumber)
    .maybeSingle();
  return error ? null : data as OrderWithItems | null;
}

export async function getOrderByNumber(orderNumber: string): Promise<OrderWithItems | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("order_number", orderNumber)
    .maybeSingle();

  if (error || !data) return null;
  return data as OrderWithItems;
}

export async function getUserOrders(userId: string): Promise<OrderWithItems[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as OrderWithItems[];
}
