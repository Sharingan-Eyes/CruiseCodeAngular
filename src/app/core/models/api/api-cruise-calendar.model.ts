export interface CruiseEvents {
    id: number;
    color: string;
    backgroundColor: string;
    allDay: false;
    start: string;
    end: string | null;
    title: string;
    description: string;
    className: string;
    url: string;
    portId: number;
    tourInventoryAllocatedSeats: number;
    totalBooking: number;
    dockId: number | null;
}

export interface Docks {
    dockId: number;
    dockName: string;
    isActive: boolean | null;
    companyUniqueID: string;
    portId: number;
    portName: string;
    label: string | null;
}

export interface CompanyPort {
    portId: number;
    portName: string;
    companyUniqueID: string | null;
    isActive: boolean;
    createDate: string | null;
    createBy: string | null;
    lastModifiedDate: string | null;
    lastModifiedBy: string | null;
    mapFileName: string | null;
    mapFilePath: string | null;
    country: string | null;
    isDefault: boolean;
    region: string;
}
