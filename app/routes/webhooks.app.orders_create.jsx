import { authenticate } from "../shopify.server";

export const action = async ({ request }) => {
  const { topic, shop, session, payload } = await authenticate.webhook(request);
  // const payload = await request.json();

  console.log("Order Create webhook:", payload);

  return new Response("OK");
};