import { authenticate } from "../shopify.server";
import { PrismaClient } from "@prisma/client";

export const action = async ({ request }) => {
  const { shop, payload } = await authenticate.webhook(request);
  const prisma = new PrismaClient();

  try {
    const product = await prisma.product.create({
      data: {
        shopifyId: payload.admin_graphql_api_id,
        shop: shop,
        title: payload.title,
        description: payload.body_html, // Shopify sends description as `body_html`
        vendor: payload.vendor,
        status: payload.status,
        imageUrl: payload?.image?.src,
        variants: {
          create: payload.variants.map((variant) => ({
            variantId: variant.admin_graphql_api_id,
            title: variant.title,
            sku: variant.sku,
            price: parseFloat(variant.price), // ensure DECIMAL is valid
            inventory: variant.inventory_quantity,
          })),
        },
      },
      include: {
        variants: true,
      },
    });

    console.log("✅ Product Created with Variants:", product);

    return new Response("OK");
  } catch (error) {
    console.error("❌ Webhook Error:", error);
    return new Response("Error", { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
};
