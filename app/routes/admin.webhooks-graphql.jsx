// app/routes/admin.webhooks-graphql.jsx
import { authenticate } from "../shopify.server";
 

const GET_WEBHOOKS_QUERY = `
  query {
    webhookSubscriptions(first: 50) {
      edges {
        node {
          id
          callbackUrl
          topic
          format
          createdAt
          updatedAt
        }
      }
    }
  }
`;

export const loader = async ({ request }) => {
  const { admin } = await authenticate.admin(request);

  try {
    const response = await admin.graphql(GET_WEBHOOKS_QUERY);
    const data = await response.json();
    // console.log("GET_WEBHOOKS_QUERY", data);

    return Response.json({
      webhooks: data.data.webhookSubscriptions.edges,
      success: true
    });
  } catch (error) {
    console.error("Error fetching webhooks:", error);
    return Response.json({
      error: "Failed to fetch webhooks",
      success: false
    }, { status: 500 });
  }
};