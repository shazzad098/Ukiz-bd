// Advance payment gate: an order must not be confirmed until at least the
// delivery charge has been received and verified.
//
// DATABASE_URL is forced empty so everything runs against the in-memory
// catalogue, exactly like the other order tests.
process.env.DATABASE_URL = "";

import crypto from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { CUSTOMER_COOKIE } from "./customerAuth";
import { ADMIN_COOKIE } from "./adminAuth";
import { getCookieSecret } from "./_core/env";
import type { TrpcContext } from "./_core/context";
import { createProduct, getOrderById, listProducts } from "./db";

type Captured = Array<{ name: string; value: string }>;

beforeAll(async () => {
  await createProduct({
    name: "Advance Fixture",
    brand: "Advance House",
    family: "Test / Advance",
    notes: "Fixture note",
    price: 1000,
    sizes: JSON.stringify(["10ml"]),
    sizePrices: JSON.stringify({ "10ml": 1000 }),
    sizeStocks: JSON.stringify({ "10ml": 10 }),
    audience: "Unisex",
    vibe: "Fresh",
    type: "EDT",
    premiumName: null,
    premiumPrice: null,
    premiumStock: 0,
    image: "https://images.example.test/advance.webp",
    badge: null,
    tone: "#dad7d0",
    stock: 10,
    status: "In stock",
  });
});

function mockReq(cookieHeader?: string) {
  return {
    protocol: "http",
    headers: cookieHeader ? { cookie: cookieHeader } : {},
    socket: { remoteAddress: "127.0.0.1" },
  } as unknown as TrpcContext["req"];
}

function mockRes(captured: Captured) {
  return {
    cookie: (name: string, value: string) => captured.push({ name, value }),
    clearCookie: () => {},
  } as unknown as TrpcContext["res"];
}

async function signIn(name: string, phone: string): Promise<TrpcContext> {
  const captured: Captured = [];
  await appRouter.createCaller({ req: mockReq(), res: mockRes(captured), user: null }).customer.signup({
    name,
    email: `${name.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`,
    password: "secret123",
    phone,
  });
  const cookie = captured[0];
  if (!cookie || cookie.name !== CUSTOMER_COOKIE) throw new Error("signup did not issue a customer session cookie");
  return { req: mockReq(`${cookie.name}=${cookie.value}`), res: mockRes([]), user: null };
}

function adminContext(): TrpcContext {
  const payload = Buffer.from(
    JSON.stringify({ sub: "test-admin", role: "super_admin", exp: Date.now() + 60 * 60 * 1000 })
  ).toString("base64url");
  const signature = crypto.createHmac("sha256", getCookieSecret()).update(payload).digest("hex");
  return { req: mockReq(`${ADMIN_COOKIE}=${payload}.${signature}`), res: mockRes([]), user: null };
}

function orderInput(overrides: Record<string, unknown> = {}) {
  return {
    items: [{ productId: "1", name: "Advance Fixture", size: "10ml", price: 1, quantity: 1 }],
    name: "Advance Tester",
    phone: "01700000000",
    address: "Dhaka",
    zone: "inside" as const,
    paymentMethod: "cod" as const,
    ...overrides,
  };
}

describe("advance delivery charge", () => {
  it("rejects a COD order when the advance transfer details are missing", async () => {
    const caller = appRouter.createCaller(await signIn("No Advance Tester", "01700000010"));
    await expect(caller.orders.create(orderInput())).rejects.toMatchObject({
      code: "BAD_REQUEST",
      message: expect.stringContaining("delivery charge"),
    });
  });

  it("rejects an invalid sender number", async () => {
    const caller = appRouter.createCaller(await signIn("Bad Sender Tester", "01700000011"));
    await expect(
      caller.orders.create(orderInput({ senderNumber: "12345", trxId: "TX123456" }))
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("keeps the order unconfirmed until an admin verifies the advance", async () => {
    const ctx = await signIn("Awaiting Tester", "01700000012");
    const caller = appRouter.createCaller(ctx);
    const created = await caller.orders.create(
      orderInput({ senderNumber: "01700000012", trxId: "tx123456" })
    );

    // 1000 + 80 inside-Dhaka delivery.
    expect(created.total).toBe(1080);
    expect(created.advanceDue).toBe(80);

    const pending = (await caller.orders.mine()).find(order => order.id === created.orderId)!;
    expect(pending.status).toBe("Pending");
    expect(pending.paymentStatus).toBe("verifying");
    expect(pending.paidAmount).toBe(0);
    expect(pending.senderNumber).toBe("01700000012");
    expect(pending.trxId).toBe("TX123456");

    const admin = appRouter.createCaller(adminContext());
    await expect(
      admin.admin.verifyPayment({ id: created.orderId, action: "confirm" })
    ).resolves.toMatchObject({ status: "Processing" });

    const confirmed = await getOrderById(created.orderId);
    expect(confirmed?.status).toBe("Processing");
    expect(confirmed?.paymentStatus).toBe("advance_paid");
    expect(confirmed?.paidAmount).toBe(80);
  });

  it("cancels the order and releases stock when the advance is rejected", async () => {
    const ctx = await signIn("Reject Advance Tester", "01700000013");
    const caller = appRouter.createCaller(ctx);
    const before = (await listProducts()).find(product => product.id === 1)!;
    const beforeStock = Number(JSON.parse(before.sizeStocks ?? "{}")["10ml"]);

    const created = await caller.orders.create(
      orderInput({
        senderNumber: "01700000013",
        trxId: "TX654321",
        items: [{ productId: "1", name: "Advance Fixture", size: "10ml", price: 1, quantity: 2 }],
      })
    );
    const reserved = (await listProducts()).find(product => product.id === 1)!;
    expect(Number(JSON.parse(reserved.sizeStocks ?? "{}")["10ml"])).toBe(beforeStock - 2);

    const admin = appRouter.createCaller(adminContext());
    await expect(
      admin.admin.verifyPayment({ id: created.orderId, action: "reject" })
    ).resolves.toMatchObject({ status: "Cancelled" });

    const cancelled = await getOrderById(created.orderId);
    expect(cancelled?.status).toBe("Cancelled");
    expect(cancelled?.paymentStatus).toBe("failed");
    expect(cancelled?.paidAmount).toBe(0);

    const released = (await listProducts()).find(product => product.id === 1)!;
    expect(Number(JSON.parse(released.sizeStocks ?? "{}")["10ml"])).toBe(beforeStock);
  });

  it("confirms free-delivery orders immediately because nothing is due up front", async () => {
    const caller = appRouter.createCaller(await signIn("Free Delivery Tester", "01700000014"));
    const created = await caller.orders.create(
      orderInput({
        items: [{ productId: "1", name: "Advance Fixture", size: "10ml", price: 1, quantity: 3 }],
      })
    );
    expect(created.advanceDue).toBe(0);
    const order = (await caller.orders.mine()).find(row => row.id === created.orderId)!;
    expect(order.status).toBe("Processing");
    expect(order.paymentStatus).toBe("unpaid");
  });

  it("refuses to verify an order that has no pending advance", async () => {    const caller = appRouter.createCaller(await signIn("Nothing Pending Tester", "01700000015"));
    const created = await caller.orders.create(
      orderInput({
        items: [{ productId: "1", name: "Advance Fixture", size: "10ml", price: 1, quantity: 3 }],
      })
    );
    const admin = appRouter.createCaller(adminContext());
    await expect(
      admin.admin.verifyPayment({ id: created.orderId, action: "confirm" })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("blocks the status dropdown from confirming an unverified order", async () => {
    const ctx = await signIn("Dropdown Tester", "01700000016");
    const caller = appRouter.createCaller(ctx);
    const created = await caller.orders.create(
      orderInput({ senderNumber: "01700000016", trxId: "TX777777" })
    );

    const admin = appRouter.createCaller(adminContext());
    for (const status of ["Processing", "Shipped", "Delivered"] as const) {
      await expect(
        admin.admin.updateOrderStatus({ id: created.orderId, status })
      ).rejects.toMatchObject({ code: "PRECONDITION_FAILED" });
    }

    // Cancelling is still allowed and releases the stock.
    await expect(
      admin.admin.updateOrderStatus({ id: created.orderId, status: "Cancelled" })
    ).resolves.toMatchObject({ success: true });
  });

  it("rejects a TrxID that another order already used", async () => {
    const caller = appRouter.createCaller(await signIn("Duplicate Trx Tester", "01700000017"));
    await caller.orders.create(
      orderInput({ senderNumber: "01700000017", trxId: "duplicate01" })
    );
    await expect(
      caller.orders.create(orderInput({ senderNumber: "01700000018", trxId: "DUPLICATE01" }))
    ).rejects.toMatchObject({ code: "CONFLICT" });
  });
});
