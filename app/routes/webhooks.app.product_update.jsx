// app/routes/webhooks.app.product_update.jsx
import { authenticate } from "../shopify.server";
import { saveProduct } from "../models/product.server";

export const action = async ({ request }) => {
  const { topic, shop, payload } = await authenticate.webhook(request);

  try {
    const product = await saveProduct(shop, payload);
    console.log("✅ Product Updated Webhook Triggred:", product);
    return new Response("OK");
  } catch (error) {
    return new Response("Error", { status: 500 });
  }
};
