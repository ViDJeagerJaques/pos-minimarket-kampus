import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import test from "node:test";
import {
  createTempDatabase,
  FIXED_NOW,
  insertBaseFixture,
  migrateFresh,
} from "../../db/test/helpers.ts";
import { createAuthService } from "../auth/service.ts";
import { createSessionStore } from "../auth/session.ts";
import { createCatalogService } from "../catalog/service.ts";
import { createCheckoutService } from "../checkout/service.ts";
import { createSecurityLogger } from "../security/securityLog.ts";
import { createShiftService } from "../shift/service.ts";
import { startHttpServer } from "./app.ts";

const ADMIN_PASS = `adm-${randomBytes(8).toString("hex")}`;
const CASHIER_PASS = `kas-${randomBytes(8).toString("hex")}`;

async function setupServer() {
  const database = createTempDatabase("pos-pricing-http-");
  const db = database.open();
  migrateFresh(database);
  insertBaseFixture(db);

  db.prepare(
    `INSERT INTO inventory_movements (product_id, kind, delta, opening_batch_ref, actor_id, created_at_ms)
     VALUES (1, 'OPENING', 10, 'HTTP-OPEN-PRICING', 1, ?)`,
  ).run(FIXED_NOW);

  const securityLog = createSecurityLogger({ sink: () => {} });
  const sessions = createSessionStore(db, { secret: randomBytes(32), ttlMs: 600_000 });
  const auth = createAuthService(db, { sessions, securityLog });
  const catalog = createCatalogService(db, { now: () => FIXED_NOW });
  const shift = createShiftService(db, { now: () => FIXED_NOW });
  const checkout = createCheckoutService(db, { now: () => FIXED_NOW + 10 });

  const adminActor = { userId: 1, username: "admin.fixture", role: "ADMIN" as const };
  auth.createUser(adminActor, {
    username: "admin.pricing.http",
    password: ADMIN_PASS,
    role: "ADMIN",
  });
  auth.createUser(adminActor, {
    username: "kasir.pricing.http",
    password: CASHIER_PASS,
    role: "CASHIER",
  });

  const running = await startHttpServer({
    port: 0,
    auth,
    sessions,
    securityLog,
    catalog,
    shift,
    checkout,
  });

  async function req(method: string, urlPath: string, body?: unknown, token?: string) {
    const res = await fetch(`${running.url}/api/v1${urlPath}`, {
      method,
      headers: {
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const json = (await res.json()) as { data?: any; error?: any };
    return { status: res.status, json };
  }

  return {
    db,
    productId: 1,
    req,
    async cleanup() {
      await running.close();
      db.close();
      database.cleanup();
    },
  };
}

test("HTTP /pricing/*: alur lengkap, NEG-01, NEG-02, dan produk lama tetap terjual", async () => {
  const ctx = await setupServer();
  try {
    const loginAdmin = await ctx.req("POST", "/auth/login", {
      username: "admin.pricing.http",
      password: ADMIN_PASS,
    });
    assert.equal(loginAdmin.status, 200);
    const adminToken = loginAdmin.json.data.token as string;

    const loginCashier = await ctx.req("POST", "/auth/login", {
      username: "kasir.pricing.http",
      password: CASHIER_PASS,
    });
    assert.equal(loginCashier.status, 200);
    const cashierToken = loginCashier.json.data.token as string;

    // 1. Simulasi markup vs margin
    const sim = await ctx.req(
      "POST",
      "/pricing/simulate",
      { costRp: 8000, sellingPriceRp: 10000 },
      adminToken,
    );
    assert.equal(sim.status, 200, JSON.stringify(sim.json));
    assert.equal(sim.json.data.markupPct, 25);
    assert.equal(sim.json.data.marginPct, 20);
    assert.equal(sim.json.data.persisted, false);

    // 2. Perlakuan pajak tervalidasi
    const tax = await ctx.req(
      "POST",
      "/pricing/tax-treatments",
      {
        code: "TAX-UJI",
        name: "Pajak Uji 5%",
        taxMode: "EXCLUDED",
        rateBps: 500,
        roundingPolicy: "ROUND",
        version: 1,
        effectiveAtMs: FIXED_NOW,
        active: true,
      },
      adminToken,
    );
    assert.equal(tax.status, 201);
    const taxId = tax.json.data.id as number;

    const prodRow = ctx.db.prepare("SELECT price_rp FROM products WHERE id = ?").get(ctx.productId) as { price_rp: number };
    // 3. Usulan perubahan harga tidak langsung ubah harga produk
    const prop = await ctx.req(
      "POST",
      "/pricing/proposals",
      {
        productId: ctx.productId,
        expectedCurrentPriceRp: Number(prodRow.price_rp),
        costBasisRp: 4000,
        taxTreatmentId: taxId,
        mode: "MARKUP",
        rateBps: 2500,
        roundingPolicy: "CEIL",
        roundingStepRp: 100,
        reason: "Kenaikan modal",
      },
      adminToken,
    );
    assert.equal(prop.status, 201);
    const proposalId = prop.json.data.id as number;

    // NEG-02: kasir tidak boleh approve & alasan kosong ditolak
    const forbiddenApprove = await ctx.req(
      "POST",
      `/pricing/proposals/${proposalId}/approve`,
      { reviewReason: "Coba" },
      cashierToken,
    );
    assert.equal(forbiddenApprove.status, 403);

    const emptyReasonApprove = await ctx.req(
      "POST",
      `/pricing/proposals/${proposalId}/approve`,
      { reviewReason: "   " },
      adminToken,
    );
    assert.equal(emptyReasonApprove.status, 422);

    // Approve sah -> harga berubah
    const approved = await ctx.req(
      "POST",
      `/pricing/proposals/${proposalId}/approve`,
      { reviewReason: "Disetujui admin" },
      adminToken,
    );
    assert.equal(approved.status, 200);
    assert.equal(approved.json.data.status, "APPROVED");

    // Gate deployment produksi (Finding 2): POS_DB_PROFILE=operational tanpa POS_BIZ_04_07_APPROVED=1 diblokir 403
    const prevProfile = process.env.POS_DB_PROFILE;
    const prevApproved = process.env.POS_BIZ_04_07_APPROVED;
    try {
      process.env.POS_DB_PROFILE = "operational";
      delete process.env.POS_BIZ_04_07_APPROVED;
      const gated = await ctx.req(
        "POST",
        `/pricing/proposals/${proposalId}/approve`,
        { reviewReason: "Uji gate" },
        adminToken,
      );
      assert.equal(gated.status, 403);
    } finally {
      if (prevProfile === undefined) delete process.env.POS_DB_PROFILE;
      else process.env.POS_DB_PROFILE = prevProfile;
      if (prevApproved === undefined) delete process.env.POS_BIZ_04_07_APPROVED;
      else process.env.POS_BIZ_04_07_APPROVED = prevApproved;
    }

    // 4. Aturan diskon & NEG-01 evaluasi server
    const disc = await ctx.req(
      "POST",
      "/pricing/discount-rules",
      {
        code: "POT3000",
        name: "Potongan 3000",
        kind: "NOMINAL",
        value: 3000,
        maxDiscountRp: null,
        minSubtotalRp: null,
        stackable: false,
        allowedRoles: ["ADMIN", "CASHIER"],
        active: true,
      },
      adminToken,
    );
    assert.equal(disc.status, 201);

    const negTotal = await ctx.req(
      "POST",
      "/pricing/discount-rules/evaluate",
      { subtotalRp: 2000, ruleCodes: ["POT3000"] },
      cashierToken,
    );
    assert.equal(negTotal.status, 422);

    const okEval = await ctx.req(
      "POST",
      "/pricing/discount-rules/evaluate",
      { subtotalRp: 10000, ruleCodes: ["POT3000"] },
      cashierToken,
    );
    assert.equal(okEval.status, 200);
    assert.equal(okEval.json.data.totalDiscountRp, 3000);
    assert.equal(okEval.json.data.finalTotalRp, 7000);

    // 5. Produk lama tetap terjual di checkout
    const openShift = await ctx.req("POST", "/shifts/open", { openingCashRp: 50000 }, cashierToken);
    assert.equal(openShift.status, 200);
    const shiftId = openShift.json.data.id as number;
    const prep = await ctx.req(
      "POST",
      "/checkouts/prepare",
      {
        attemptKey: "wp020-old-product-sale",
        shiftId,
        payment: { method: "CASH" },
        items: [{ productId: ctx.productId, quantity: 1 }],
      },
      cashierToken,
    );
    assert.equal(prep.status, 200, JSON.stringify(prep.json));
    const sale = await ctx.req(
      "POST",
      "/checkouts/commit",
      {
        attemptKey: "wp020-old-product-sale",
        requestHash: prep.json.data.requestHash,
        shiftId,
        paymentConfirmation: { method: "CASH", cashReceivedRp: 10000 },
      },
      cashierToken,
    );
    assert.equal(sale.status, 200, JSON.stringify(sale.json));
    assert.equal(sale.json.data.totalRp, approved.json.data.proposedPriceRp);
  } finally {
    await ctx.cleanup();
  }
});
