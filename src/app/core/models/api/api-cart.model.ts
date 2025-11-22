export interface ApiAddToCartRequest {
    cartTourServicesId: number;
    adults: number;
    children: number;
    infants: number;
    tourInventoryId: number;
    shipCompanyId: number;
    shipId: number;
    isCruisePassenger: boolean;
    addons: {
        cartAddonsId: number;
        addonsId: number;
        qty: number;
    }[];
}
