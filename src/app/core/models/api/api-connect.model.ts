export interface RequestApiKey {
    id?: string;
    website: string;
    email: string;
    companyName: string;
    associatedUserId: string;
    createdDate: string; // "2024-01-18T05:05:21.454Z",
    accepted: boolean;
}

export interface RequestedApiKey extends Omit<RequestApiKey, 'id'> {
    id: string;
}

export interface GeneratedApiKey {
    item1: string;
    item2: string;
}
