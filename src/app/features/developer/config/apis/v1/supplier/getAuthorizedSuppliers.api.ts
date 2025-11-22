import { IApiInformation } from '../../api-information.type';
import { CommonErrors } from '../common';

const GetAuthorizedSuppliersResponse = [
    {
        id: '1',
        name: 'Alaska X',
        endpoint: '72aca93d-62a8-48e8-abf5-9814dc7604ae',
        contact: {
            fullName: 'Robert Murphy',
            firstName: 'Robert',
            lastName: 'Murphy',
            emailAddress: 'service@alaskax.com',
            phoneNumber: '+19079834444',
            locales: [],
            postalCode: '99840',
            country: 'United States',
            notes: 'http://www.AlaskaX.com',
        },
    },
];

export const GetAuthorizedSuppliers: IApiInformation = {
    path: 'ConnectSupplier/GetAuthorizedSuppliers',
    order: 1,
    description: 'Returns all available authorized suppliers for the API key.',
    httpMethod: 'GET',
    headers: [
        {
            fieldName: 'Connect-ApiKey',
            fieldType: 'string',
            required: true,
            example: 'asdfd:asdfg1234',
        },
    ],
    response: {
        success: {
            '200': {
                description: 'Successfully retrieved suppliers list',
            },
        },
        error: CommonErrors,
    },
    request: [],
    samples: {
        response: GetAuthorizedSuppliersResponse,
    },
};
