import { json } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import prisma from "../db.server";
import { authenticate } from "../shopify.server";
import { Page, LegacyCard, Text } from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { GET_PRODUCT_QUERY } from "../graphQlApi/productQuery"

export const loader = async ({ request, params }) => {
  const { session, admin } = await authenticate.admin(request);
  const shopDomain = session.shop;

  // First, get the product from your local database
  const dbproducts = await prisma.product.findFirst({
    where: { id: params.id, shop: shopDomain },
  });

  // CRITICAL: Check if the product was found in your DB.
  // If not, throw a 404 error.
  if (!dbproducts) {
    throw new Response("Product not found in local database", { status: 404 });
  }
  console.log("dbProduct", dbproducts.shopifyId, admin)
  try {
    const response = await admin.graphql(GET_PRODUCT_QUERY, {
      variables: {
        id: dbproducts.shopifyId,
      },
    });
    
    const responseJson = await response.json();
    const product = responseJson.data?.product; // 👈 Correct path
    
    console.log("Product details from Shopify GraphQL:", product);
    
    if (!product) {
      throw new Response("Product Not Found on Shopify", { status: 404 });
    }
    
    return json({ product });

  } catch (error) {
    // This will catch any errors from the graphql call
    console.error("Failed to fetch product from Shopify:", error);
    throw new Response("Error fetching product data", { status: 500 });
  }
};

export default function ProductDetailPage() {
  const { product } = useLoaderData();
  console.log("Product View Page", product)
  return (
    <Page backAction={{content: 'Settings', url: '/app/products'}} title={product.title}>
      <TitleBar title={product.title} />
      <LegacyCard sectioned>
        <Text as="h2" variant="headingMd">{product.title}</Text>
        <Text as="p"><strong>Vendor:</strong> {product.vendor}</Text>
        <Text as="p"><strong>Status:</strong> {product.status}</Text>
      </LegacyCard>
    </Page>
  );
}
