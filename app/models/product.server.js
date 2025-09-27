// app/models/product.server.js
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export async function saveProduct(shop, payload) {
  try {
    // Ensure variants is always an array
    const variants = Array.isArray(payload.variants) ? payload.variants : [];

    const product = await prisma.product.upsert({
      where: { shopifyId: payload.admin_graphql_api_id },
      update: {
        title: payload.title,
        description: payload.body_html,
        vendor: payload.vendor,
        status: payload.status,
        imageUrl: payload?.image?.src,
        variants: {
          upsert: variants.map((variant) => ({
            where: { variantId: variant.admin_graphql_api_id },
            update: {
              title: variant.title,
              sku: variant.sku,
              price: parseFloat(variant.price || 0),
              inventory: variant.inventory_quantity ?? 0,
            },
            create: {
              variantId: variant.admin_graphql_api_id,
              title: variant.title,
              sku: variant.sku,
              price: parseFloat(variant.price || 0),
              inventory: variant.inventory_quantity ?? 0,
            },
          })),
        },
      },
      create: {
        shopifyId: payload.admin_graphql_api_id,
        shop,
        title: payload.title,
        description: payload.body_html,
        vendor: payload.vendor,
        status: payload.status,
        imageUrl: payload?.image?.src,
        variants: {
          create: variants.map((variant) => ({
            variantId: variant.admin_graphql_api_id,
            title: variant.title,
            sku: variant.sku,
            price: parseFloat(variant.price || 0),
            inventory: variant.inventory_quantity ?? 0,
          })),
        },
      },
      include: { variants: true },
    });

    console.log("✅ Product saved:", product);
    return product;
  } catch (error) {
    console.error("❌ Error saving product:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}
