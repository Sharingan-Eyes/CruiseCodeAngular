export interface AgentBookingStatementListItem {
    startDate: string;
    endDate: string;
    month: string;
    totalSalesAmount: number;
    totalEarnedCommission: number;
    monthIndex: number;
    agentId: number;
}

export interface AgentBookingStatementByMonthItem {
    adults: number | null;
    bookingDateString: string;
    bookingID: number;
    bookingNumber: string;
    bookingTimeString: string | null;
    children: number | null;
    cruiseLineName: string | null;
    firstName: string;
    infants: null;
    lastName: number | null;
    paymentType: string;
    phoneNumber: string | null;
    pickUp: string | null;
    shipName: string | null;
    totalEarnedCommission: number;
    totalSalesAmount: number;
    tourInventoryID: number;
    tourName: string;
    reservationBookingId: string;
}
