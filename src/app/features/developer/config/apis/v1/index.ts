import { ApiDetails } from '../api-information.type';
import { ApiKey } from './apiKey';
import { Booking } from './booking';
import { Product } from './product';
import { Supplier } from './supplier';

export const V1Apis: ApiDetails = {
    apikey: ApiKey,
    product: Product,
    supplier: Supplier,
    booking: Booking,
};
