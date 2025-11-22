import { IApiInformation } from '../../api-information.type';
import { CommonErrors } from '../common';

const CheckApiKeyResponse = {
    isValid: true,
};

export const CheckApiKey: IApiInformation = {
    path: 'APIKey/CheckAPIKey2',
    order: 1,
    description: 'Checks the validity of your API Key',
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
                description: 'Your API Key is valid',
            },
        },
        error: CommonErrors,
    },
    request: [],
    samples: {
        response: CheckApiKeyResponse,
    },
};
