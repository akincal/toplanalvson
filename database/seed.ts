import { Client } from "pg";
import { faker } from "@faker-js/faker";

// ----------------------------------------
// 1) Konfigürasyon
// ----------------------------------------

const DATABASE_URL =
  process.env.DATABASE_URL ||
  "postgres://postgres:password123@localhost:5432/ecommerce_db"; // kendi DB adını ve şifreni yaz

const USER_COUNT = 800;
const CATEGORY_COUNT = 20;
const PRODUCT_COUNT = 500;

const ADDRESS_PER_USER_MIN = 1;
const ADDRESS_PER_USER_MAX = 3;

const SHARED_CART_COUNT = 500;
const CART_PARTICIPANTS_MIN = 3;
const CART_PARTICIPANTS_MAX = 10;

const ORDER_COUNT = 400;
const ORDER_ITEMS_PER_ORDER_MIN = 1;
const ORDER_ITEMS_PER_ORDER_MAX = 5;

// ----------------------------------------
// 2) DB client
// ----------------------------------------

const client = new Client({
  connectionString: DATABASE_URL,
});

type IdRow = { id: number };

// ----------------------------------------
// 3) YARDIMCI FONKSİYONLAR
// ----------------------------------------

// Users
async function insertUsers(count: number): Promise<number[]> {
  const ids: number[] = [];
  const usedEmails = new Set<string>(); // UNIQUE (email) için

  for (let i = 0; i < count; i++) {
    let email = faker.internet.email().toLowerCase();
    while (usedEmails.has(email)) {
      email = faker.internet.email().toLowerCase();
    }
    usedEmails.add(email);

    const password = "Password123!"; // gerçek projede hash olmalı
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const phone = faker.number.int({ min: 5000000000, max: 5999999999 }).toString();
    const isAdmin = Math.random() < 0.05; // %5 admin

    const res = await client.query<IdRow>(
      `
      INSERT INTO users (email, password, first_name, last_name, phone, is_admin)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING user_id AS id
    `,
      [email, password, firstName, lastName, phone, isAdmin]
    );

    ids.push(res.rows[0].id);
  }

  console.log(`Inserted ${ids.length} users`);
  return ids;
}

// Categories (hiyerarşik yapı)
async function insertCategories(count: number): Promise<number[]> {
  const ids: number[] = [];

  const topLevelCount = Math.max(3, Math.floor(count / 4)); // birkaç üst seviye kategori
  for (let i = 0; i < count; i++) {
    const name = faker.commerce.department() + " " + (i + 1);
    const description = faker.commerce.productDescription();

    let parentId: number | null = null;
    if (i >= topLevelCount && ids.length > 0) {
      parentId = ids[Math.floor(Math.random() * ids.length)];
    }

    const res = await client.query<IdRow>(
      `
      INSERT INTO categories (name, description, parent_category_id)
      VALUES ($1, $2, $3)
      RETURNING category_id AS id
    `,
      [name, description, parentId]
    );

    ids.push(res.rows[0].id);
  }

  console.log(`Inserted ${ids.length} categories`);
  return ids;
}

// Products
async function insertProducts(
  count: number,
  categoryIds: number[]
): Promise<number[]> {
  const ids: number[] = [];

  for (let i = 0; i < count; i++) {
    const categoryId =
      categoryIds[Math.floor(Math.random() * categoryIds.length)];

    const name = faker.commerce.productName();
    const description = faker.commerce.productDescription();

    // Fiyatlar ve stok (CHECK constraint'lerine uygun)
    const regularPrice = Number(
      faker.commerce.price({ min: 50, max: 10000, dec: 2 })
    );
    const discountFactor = 0.6 + Math.random() * 0.25; // %60–85 arası
    const wholesalePrice = Number(
      (regularPrice * discountFactor).toFixed(2)
    );

    const minimumOrderQuantity = faker.number.int({ min: 1, max: 50 });
    const stockQuantity = faker.number.int({ min: 10, max: 1000 });

    const imageUrl = faker.image.url();

    const res = await client.query<IdRow>(
      `
      INSERT INTO products
        (name, description, category_id,
         regular_price, wholesale_price,
         minimum_order_quantity, stock_quantity, image_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING product_id AS id
    `,
      [
        name,
        description,
        categoryId,
        regularPrice,
        wholesalePrice,
        minimumOrderQuantity,
        stockQuantity,
        imageUrl,
      ]
    );

    ids.push(res.rows[0].id);
  }

  console.log(`Inserted ${ids.length} products`);
  return ids;
}

// Addresses
async function insertAddresses(userIds: number[]): Promise<number[]> {
  const ids: number[] = [];

  for (const userId of userIds) {
    const addressCount = faker.number.int({
      min: ADDRESS_PER_USER_MIN,
      max: ADDRESS_PER_USER_MAX,
    });

    for (let i = 0; i < addressCount; i++) {
      const title = i === 0 ? "Ev" : "İş " + i;
      const fullAddress = faker.location.streetAddress() + " " + faker.location.secondaryAddress();
      const city = faker.location.city();
      const postalCode = faker.location.zipCode();
      const isDefault = i === 0;

      const res = await client.query<IdRow>(
        `
        INSERT INTO addresses
          (user_id, title, full_address, city, postal_code, is_default)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING address_id AS id
      `,
        [userId, title, fullAddress, city, postalCode, isDefault]
      );

      ids.push(res.rows[0].id);
    }
  }

  console.log(`Inserted ${ids.length} addresses`);
  return ids;
}

// Shared carts
async function insertSharedCarts(
  count: number,
  productIds: number[]
): Promise<number[]> {
  const ids: number[] = [];
  const statusValues: Array<"active" | "completed" | "expired"> = [
    "active",
    "completed",
    "expired",
  ];

  for (let i = 0; i < count; i++) {
    const productId =
      productIds[Math.floor(Math.random() * productIds.length)];

    const targetQuantity = faker.number.int({ min: 10, max: 500 });
    const status = statusValues[Math.floor(Math.random() * statusValues.length)];

    const createdAt = faker.date.past({ years: 1 });
    const expiresAt = new Date(
      createdAt.getTime() +
        faker.number.int({ min: 3, max: 30 }) * 24 * 60 * 60 * 1000
    );

    const res = await client.query<IdRow>(
      `
      INSERT INTO shared_carts
        (product_id, current_quantity, target_quantity, status, created_at, expires_at)
      VALUES ($1, 0, $2, $3, $4, $5)
      RETURNING cart_id AS id
    `,
      [productId, targetQuantity, status, createdAt, expiresAt]
    );

    ids.push(res.rows[0].id);
  }

  console.log(`Inserted ${ids.length} shared_carts`);
  return ids;
}

// Cart participants (trigger current_quantity'yi güncelleyecek)
async function insertCartParticipants(
  cartIds: number[],
  userIds: number[]
): Promise<number[]> {
  const ids: number[] = [];

  for (const cartId of cartIds) {
    const participantsCount = faker.number.int({
      min: CART_PARTICIPANTS_MIN,
      max: CART_PARTICIPANTS_MAX,
    });

    const usedUserIds = new Set<number>(); // UNIQUE(cart_id, user_id) için

    for (let i = 0; i < participantsCount; i++) {
      let userId = userIds[Math.floor(Math.random() * userIds.length)];
      while (usedUserIds.has(userId)) {
        userId = userIds[Math.floor(Math.random() * userIds.length)];
      }
      usedUserIds.add(userId);

      const quantity = faker.number.int({ min: 1, max: 50 });
      const addedAt = faker.date.recent({ days: 90 });

      const res = await client.query<IdRow>(
        `
        INSERT INTO cart_participants
          (cart_id, user_id, quantity, added_at)
        VALUES ($1, $2, $3, $4)
        RETURNING participant_id AS id
      `,
        [cartId, userId, quantity, addedAt]
      );

      ids.push(res.rows[0].id);
      // current_quantity trigger ile güncelleniyor
    }
  }

  console.log(`Inserted ${ids.length} cart_participants`);
  return ids;
}

// Orders & order_items
async function insertOrdersAndItems(
  count: number,
  userIds: number[],
  addressIds: number[],
  productIds: number[]
): Promise<{ orderIds: number[]; orderItemIds: number[] }> {
  const orderIds: number[] = [];
  const orderItemIds: number[] = [];

  const statusValues: Array<
    "pending" | "confirmed" | "shipped" | "delivered" | "cancelled"
  > = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

  for (let i = 0; i < count; i++) {
    const userId = userIds[Math.floor(Math.random() * userIds.length)];
    const shippingAddressId =
      addressIds[Math.floor(Math.random() * addressIds.length)];
    const status = statusValues[Math.floor(Math.random() * statusValues.length)];
    const createdAt = faker.date.recent({ days: 120 });

    // Önce order_items için verileri kafada oluştur, total_amount'u hesapla
    const itemsCount = faker.number.int({
      min: ORDER_ITEMS_PER_ORDER_MIN,
      max: ORDER_ITEMS_PER_ORDER_MAX,
    });

    type TempItem = { productId: number; quantity: number; unitPrice: number };
    const tempItems: TempItem[] = [];
    let totalAmount = 0;

    for (let j = 0; j < itemsCount; j++) {
      const productId =
        productIds[Math.floor(Math.random() * productIds.length)];
      const quantity = faker.number.int({ min: 1, max: 10 });
      const unitPrice = Number(
        faker.commerce.price({ min: 50, max: 10000, dec: 2 })
      );

      const lineTotal = quantity * unitPrice;
      totalAmount += lineTotal;

      tempItems.push({ productId, quantity, unitPrice });
    }

    // CHECK(total_amount > 0) için garanti
    if (totalAmount <= 0) {
      totalAmount = 100;
    }

    // Order oluştur
    const resOrder = await client.query<IdRow>(
      `
      INSERT INTO orders
        (user_id, total_amount, status, shipping_address_id, created_at)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING order_id AS id
    `,
      [userId, totalAmount, status, shippingAddressId, createdAt]
    );

    const orderId = resOrder.rows[0].id;
    orderIds.push(orderId);

    // Order items
    for (const item of tempItems) {
      const resItem = await client.query<IdRow>(
        `
        INSERT INTO order_items
          (order_id, product_id, quantity, unit_price)
        VALUES ($1, $2, $3, $4)
        RETURNING order_item_id AS id
      `,
        [orderId, item.productId, item.quantity, item.unitPrice]
      );
      orderItemIds.push(resItem.rows[0].id);
    }
  }

  console.log(
    `Inserted ${orderIds.length} orders and ${orderItemIds.length} order_items`
  );
  return { orderIds, orderItemIds };
}

// ----------------------------------------
// 4) MAIN
// ----------------------------------------

async function main() {
  await client.connect();
  console.log("Connected to database");

  try {
    await client.query("BEGIN");

    // İstersen hepsini temizlemek için (ÇOĞU ZAMAN GEREKLİDİR) yorumdan çıkar:
    /*
    await client.query("TRUNCATE order_items CASCADE");
    await client.query("TRUNCATE orders CASCADE");
    await client.query("TRUNCATE cart_participants CASCADE");
    await client.query("TRUNCATE shared_carts CASCADE");
    await client.query("TRUNCATE addresses CASCADE");
    await client.query("TRUNCATE products CASCADE");
    await client.query("TRUNCATE categories CASCADE");
    await client.query("TRUNCATE users CASCADE");
    */

    const userIds = await insertUsers(USER_COUNT);
    const categoryIds = await insertCategories(CATEGORY_COUNT);
    const productIds = await insertProducts(PRODUCT_COUNT, categoryIds);
    const addressIds = await insertAddresses(userIds);
    const cartIds = await insertSharedCarts(SHARED_CART_COUNT, productIds);
    await insertCartParticipants(cartIds, userIds);
    await insertOrdersAndItems(ORDER_COUNT, userIds, addressIds, productIds);

    await client.query("COMMIT");
    console.log("Seed completed successfully");
  } catch (err) {
    console.error("Seed failed, rolling back", err);
    await client.query("ROLLBACK");
  } finally {
    await client.end();
    console.log("Disconnected");
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
