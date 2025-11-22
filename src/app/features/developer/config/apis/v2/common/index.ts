export const CommonErrors: Record<string, { description: string }> = {
    '401': {
        description:
            'The API key is invalid, make sure that you are using the correct API Key',
    },
    '417': {
        description: 'The API key has an invalid format',
    },
    '500': { description: 'An error occurred' },
};
