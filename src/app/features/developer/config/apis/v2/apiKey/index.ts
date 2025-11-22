import { CheckApiKey } from './checkApiKey.api';

export const ApiKey = {
    displayName: 'APIKey',
    description: 'This set of API handles all API Key related operations',
    paths: {
        checkApiKey: CheckApiKey,
    },
};
