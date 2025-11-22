export interface IApiInformation {
    path: string;
    order: number;
    httpMethod: 'POST' | 'GET' | 'PUT' | 'DELETE';
    description: string;
    headers: {
        fieldName: string;
        fieldType: string;
        required: boolean;
        example: string;
    }[];
    response: {
        success: Record<string, { description: string }>;
        error: Record<string, { errorCode?: string; description: string }>;
    };
    request: {
        fieldName: string;
        fieldType: string;
        required: boolean;
        example: string;
        notes?: string;
    }[];
    samples: {
        request?: Record<string, any>;
        response?: Record<string, any>;
    };
    additionalNotes?: string; // link to markdown
}

export type ApiDetails = Record<
    string,
    {
        displayName: string;
        description: string;
        paths: Record<string, IApiInformation>;
    }
>;
