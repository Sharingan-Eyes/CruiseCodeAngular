export interface ShipCompany {
    shipCompanyId: number;
    shipCompanyName: string;
    dataSource: string;
}

export interface Ship {
    shipId: number;
    shipName: string;
}

export interface CruiseDate {
    refID: string;
    cruiseStartsInString: string;
    departureDate: string;
}

export interface ShipByTour {
    shipCompanyId: number | null;
    shipCompanyName: string;
    shipId: number | null;
    shipName: string;
}
