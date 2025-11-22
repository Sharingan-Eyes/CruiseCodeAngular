import { ApiDetails } from './apis/api-information.type';
import { V1Apis } from './apis/v1';
import { V2Apis } from './apis/v2';

export const ApiInformation: Record<string, ApiDetails> = {
    v1: V1Apis,
    v2: V2Apis,
};
