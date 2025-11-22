import { GetProducts } from './getProducts.api';
import { GetProduct } from './getProduct.api';

export const Product = {
    displayName: 'Product',
    description: 'This set of API handles all product related operations',
    paths: {
        getProducts: GetProducts,
        getProduct: GetProduct,
    },
};
