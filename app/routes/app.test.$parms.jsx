import React from 'react';
import { Page, Text } from '@shopify/polaris';
import { useLoaderData } from '@remix-run/react';
import { json } from '@remix-run/node';

export const loader = ({ params }) => {
  console.log('Test route loader is running. Param:', params.param);
  return json({ message: `Success! The parameter is: ${params.param}` });
};

export default function TestParamPage() {
  const { message } = useLoaderData();
  return (
    <Page>
      <Text as="h1">Remix Dynamic Route Test</Text>
      <p>{message}</p>
    </Page>
  );
}