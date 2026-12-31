import type Database from 'better-sqlite3';

interface CountRow {
  count: number;
}

interface SubscribersBySourceRow {
  source: string;
  count: number;
}

interface RevenueRow {
  currency: string;
  revenue_minor: number;
  orders: number;
}

interface ChatUsageRow {
  requests: number;
  input_tokens: number;
  output_tokens: number;
}

function tableExists(database: Database.Database, table: string): boolean {
  return Boolean(
    database
      .prepare<[string], { name: string }>(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",
      )
      .get(table),
  );
}

function getSales(database: Database.Database) {
  if (!tableExists(database, 'orders')) {
    return { orders: 0, tickets: 0, revenueByCurrency: [] };
  }

  const revenueByCurrency = database
    .prepare<[], RevenueRow>(
      `SELECT currency, SUM(total_minor) AS revenue_minor, COUNT(*) AS orders
       FROM orders WHERE status = 'paid'
       GROUP BY currency ORDER BY currency`,
    )
    .all()
    .map((row) => ({
      currency: row.currency,
      revenueMinor: row.revenue_minor,
      orders: row.orders,
    }));
  const paidOrders =
    database
      .prepare<[], CountRow>("SELECT COUNT(*) AS count FROM orders WHERE status = 'paid'")
      .get()?.count ?? 0;
  const tickets =
    tableExists(database, 'order_items') &&
    database
      .prepare<[], { quantity: number | null }>(
        `SELECT SUM(order_items.quantity) AS quantity
         FROM order_items
         JOIN orders ON orders.id = order_items.order_id
         WHERE orders.status = 'paid'`,
      )
      .get()?.quantity;

  return {
    orders: paidOrders,
    tickets: tickets ?? 0,
    revenueByCurrency,
  };
}

export function getAdminSummary(database: Database.Database) {
  const subscribersBySource = database
    .prepare<[], SubscribersBySourceRow>(
      `SELECT COALESCE(NULLIF(source, ''), 'direct') AS source, COUNT(*) AS count
       FROM subscribers WHERE status = 'active'
       GROUP BY COALESCE(NULLIF(source, ''), 'direct')
       ORDER BY source`,
    )
    .all();
  const failedEmails =
    database
      .prepare<[], CountRow>("SELECT COUNT(*) AS count FROM email_queue WHERE status = 'failed'")
      .get()?.count ?? 0;
  const chatUsage = tableExists(database, 'chat_usage')
    ? (database
        .prepare<[], ChatUsageRow>(
          `SELECT COUNT(*) AS requests,
                  COALESCE(SUM(input_tokens), 0) AS input_tokens,
                  COALESCE(SUM(output_tokens), 0) AS output_tokens
           FROM chat_usage`,
        )
        .get() ?? { requests: 0, input_tokens: 0, output_tokens: 0 })
    : { requests: 0, input_tokens: 0, output_tokens: 0 };
  const ordersNeedingAttention = tableExists(database, 'orders')
    ? (database
        .prepare<[], CountRow>(
          'SELECT COUNT(*) AS count FROM orders WHERE attention_reason IS NOT NULL',
        )
        .get()?.count ?? 0)
    : 0;

  return {
    sales: getSales(database),
    subscribersBySource,
    chatUsage: {
      requests: chatUsage.requests,
      inputTokens: chatUsage.input_tokens,
      outputTokens: chatUsage.output_tokens,
    },
    failedEmails,
    ordersNeedingAttention,
  };
}
