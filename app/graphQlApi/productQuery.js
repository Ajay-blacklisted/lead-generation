export const GET_PRODUCT_QUERY = `#graphql
query getProduct($id: ID!) {
    product(id: $id) {
        id
        title,
        vendor,
        status
        options {
        id
        name
        values
            optionValues {
                id
                name
            }
        }
        variants(first: 100) {
            edges {
                node {
                    id
                    price
                    compareAtPrice
                    title
                    sku
                    inventoryItem{
                        id
                    }
                    selectedOptions {
                        name
                        value
                    }
                    metafields(first: 10) {
                        edges {
                            node {
                                id
                                namespace
                                key
                                value
                                type
                            }
                        }
                    }
                    media(first: 10) {
                        edges {
                            node {
                                alt
                                mediaContentType
                                status
                                __typename
                                ... on MediaImage {
                                    id
                                    preview {
                                        image {
                                            originalSrc
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
`;