import { GetAuthorizedSuppliers } from './getAuthorizedSuppliers.api';

export const Supplier = {
    displayName: 'Supplier',
    description: 'This set of API handles all supplier related operations',
    paths: {
        getAuthorizedSuppliers: GetAuthorizedSuppliers,
    },
};
