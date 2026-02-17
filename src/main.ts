import { open } from "sqlite";
import sqlite3 from "sqlite3";

import { createSchema } from "./schema";
import { getStalePendingOrders } from "./queries/order_queries";
import { sendSlackAlert } from "./slack";

async function main() {
  const db = await open({
    filename: "ecommerce.db",
    driver: sqlite3.Database,
  });

  await createSchema(db);

  const staleOrders = await getStalePendingOrders(db, 3);

  for (const order of staleOrders) {
    const message =
      `*Stale Pending Order Alert*\n` +
      `Order #${order.order_number} has been pending for ${order.days_pending} day(s).\n` +
      `Customer: ${order.customer_name}\n` +
      `Phone: ${order.phone ?? "N/A"}\n` +
      `Total: $${order.total_amount}`;

    await sendSlackAlert("#order-alerts", message);
  }
}

main();
