import React from 'react';
import {
  Page,
  IndexTable,
  LegacyCard,
  useIndexResourceState,
  Badge,
  useBreakpoints,
  Thumbnail,
  Button,
  Icon,
} from '@shopify/polaris';
// import { ViewIcon } from '@shopify/polaris-icons';
import {
  ImageIcon,
  ViewIcon
} from '@shopify/polaris-icons';
import { TitleBar } from "@shopify/app-bridge-react";
import { json } from "@remix-run/node";
import { useLoaderData, useNavigate, Link } from "@remix-run/react";
import prisma from "../db.server";
import polarisStyles from "@shopify/polaris/build/esm/styles.css?url";
import { authenticate } from "../shopify.server";
export const links = () => [{ rel: "stylesheet", href: polarisStyles }];
export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request); // get current shop
  const shopDomain = session.shop;

  const products = await prisma.product.findMany({
    where: { shop: shopDomain }, // filter by shop
    orderBy: { createdAt: "desc" },
  });

  return json({ products });
};
export default function ProductListPage() {
  const navigate = useNavigate();
  const { products } = useLoaderData();



  const resourceName = {
    singular: 'product',
    plural: 'products',
  };

  const { selectedResources, allResourcesSelected, handleSelectionChange } = useIndexResourceState(products);

  const capitalizeFirstLetter = (str) => {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : "";
  }

  const productStatus = {
    "active": "success",
    "draft": "info",
    "archived": "critical",
  }

  const rowMarkup = products.length > 0 && products.map(
    (
      { id, shopifyId, imageUrl, shop, title, description, vendor, status, createdAt, updatedAt },
      index,
    ) => (
      <IndexTable.Row
        id={id}
        key={id}
        selected={selectedResources.includes(id)}
        position={index}
        onClick={() => { console.log("Row click") }}
      >
        <IndexTable.Cell>
          <Thumbnail
            source={imageUrl ? imageUrl : ImageIcon}
            alt={imageUrl ? title : 'Product'}
          />
        </IndexTable.Cell>
        <IndexTable.Cell>{title}</IndexTable.Cell>
        <IndexTable.Cell>{vendor}</IndexTable.Cell>
        <IndexTable.Cell><Badge tone={productStatus[status.toLowerCase()]}>{capitalizeFirstLetter(status)}</Badge></IndexTable.Cell>
        <IndexTable.Cell>
          {/* <Button onClick={() => navigate(`/app/product/${id}`)}> */}
          <Link to={`/app/product/${id}`}>
            <Icon
              source={ViewIcon}
              tone="base"
            />
            </Link>
          {/* </Button> */}
        </IndexTable.Cell>
      </IndexTable.Row>
    ),
  );
  return (
    <Page fullWidth>
      <TitleBar title="Product Listing Page" />
      <LegacyCard>
        <IndexTable
          condensed={useBreakpoints().smDown}
          resourceName={resourceName}
          itemCount={products.length}
          selectedItemsCount={
            allResourcesSelected ? 'All' : selectedResources.length
          }
          onSelectionChange={handleSelectionChange}
          headings={[
            { title: 'Product' },
            { title: 'Title' },
            { title: 'Vendor' },
            { title: 'Status' },
            { title: 'Action' },
          ]}
          pagination={{
            hasNext: true,
            onNext: () => { },
          }}
        >
          {rowMarkup}
        </IndexTable>
      </LegacyCard>
    </Page>
  );

}