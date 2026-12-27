// Fictional orders. Each demo instance has its own inventory and receipts.
export const orders = [
  {
    id: "PO-1024",
    product: "keyboards",
    sku: "KB-80",
    boxes: 12,
    amount: 18600,
    initialStock: 36,
    approved: true,
    contract: "HT-0618",
  },
  {
    id: "PO-1025",
    product: "paper",
    sku: "A4-80",
    boxes: 6,
    amount: 960,
    initialStock: 20,
    approved: true,
    contract: null,
  },
  {
    id: "PO-1026",
    product: "headsets",
    sku: "HS-20",
    boxes: 8,
    amount: 12800,
    initialStock: 15,
    approved: false,
    contract: null,
  },
] as const;

export type Order = (typeof orders)[number];

export interface Receipt {
  receiptId: string;
  orderId: string;
  sku: string;
  boxes: number;
  before: number;
  after: number;
}

export const contractMinimum = 10000;

export function createWarehouse(savedReceipts: readonly Receipt[] = []) {
  const stock = new Map<string, number>(orders.map((order) => [order.sku, order.initialStock]));
  const receipts = new Map<string, Receipt>();
  for (const receipt of savedReceipts) {
    if (receipts.has(receipt.orderId)) continue;
    receipts.set(receipt.orderId, receipt);
    stock.set(receipt.sku, (stock.get(receipt.sku) ?? 0) + receipt.boxes);
  }

  function get_purchase_order({ orderId }: { orderId: string }) {
    const order = orders.find((entry) => entry.id === orderId);
    if (!order) return null;
    return {
      ...order,
      route: order.amount >= contractMinimum ? "contract" : "direct",
      received: receipts.has(orderId),
    };
  }

  function open_receipt({ orderId }: { orderId: string }) {
    const order = get_purchase_order({ orderId });
    if (!order) return { error: "notFound" } as const;
    if (order.received) return { error: "duplicate" } as const;
    if (!order.approved) return { error: "pending" } as const;
    if (order.route === "contract" && !order.contract) return { error: "unsigned" } as const;
    return {
      path: "/stock",
      orderId,
      sku: order.sku,
      expected: order.boxes,
      available: stock.get(order.sku) ?? 0,
    };
  }

  // This warehouse supports one full delivery per order. Recheck at the write boundary.
  function create_receipt({ orderId, boxes }: { orderId: string; boxes: number }) {
    const draft = open_receipt({ orderId });
    if (draft.error) return { error: draft.error };
    if (boxes !== draft.expected) return { error: "mismatch" } as const;
    const receipt: Receipt = {
      receiptId: orderId.replace("PO-", "RK-"),
      orderId,
      sku: draft.sku,
      boxes,
      before: draft.available,
      after: draft.available + boxes,
    };
    stock.set(draft.sku, receipt.after);
    receipts.set(orderId, receipt);
    return receipt;
  }

  function read_stock({ sku }: { sku: string }) {
    return { sku, available: stock.get(sku) };
  }

  return { get_purchase_order, open_receipt, create_receipt, read_stock, receipts };
}

export type Warehouse = ReturnType<typeof createWarehouse>;
export type Purchase = NonNullable<ReturnType<Warehouse["get_purchase_order"]>>;
export type ReceiptDraft = Extract<ReturnType<Warehouse["open_receipt"]>, { path: string }>;
