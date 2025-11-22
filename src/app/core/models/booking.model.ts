import { ApiDiscountDetailsResponse, CompleteBookingDetails } from './api';
import { Cart, NewCart } from './cart.model';
import { PaymentInfo } from './payments.model';
import { TourInventoryDetails } from './tour.model';

export interface ContactInfo {
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    emailConfirm: string | null;
    primaryPhoneNumber: string | null;
    secondaryPhoneNumber: string | null;
    requests: string | null;
}

export interface ShippingInfo {
    shippingFirstName: string | null;
    shippingLastName: string | null;
    shippingAddress: string | null;
    shippingCity: string | null;
    shippingZipCode: string | null;
    country: number | null;
    state: number | null;
}

export interface Booking {
    bookingID: number;
    tourInventoryID: number;
    bookingNumber: string;
    purchaseDateString?: string;
    bookingDateString: string;
    bookingTimeString: string;
    adults: number;
    children: number;
    infants: number;
    tourName: string;
    firstName: string;
    lastName: string;
    cruiseLineName: string;
    shipName: string;
    pickUp: string;
    phoneNumber: string;
    paymentType: string;
    bookingDate: string | null;
    bookingEmail: string;
    orderID: string;
    agentsGuestEmail?: string;
    isActive: boolean;
    remainingAmountAfterRefund: number;
    isFullyRefundable: boolean;
}

export interface AdditionalBookingDetails
    extends Omit<BookingDetails, 'bookingFname' | 'bookingLname'> {
    bookingFirstName: string;
    bookingLastName: string;
}

export interface B2CBookingGroup {
    reservationBookingId: string;
    bookingAmount: number;
    tax: number;
    fee: number;
    discount: number;
    totalCost: number;
    accountType: string;
    bookings: BookingDetails[];
    cancelled: boolean;
}

export interface BookingDetails {
    noShowComment: string;
    bookingID: number;
    reservationBookingId: string;
    tourID: number;
    tourName: string;
    adultPrice: number;
    childPrice: number;
    shipCompanyId: number;
    shipCompanyName: string;
    shipId: number;
    shipName: string;
    paymentID: number;
    tourInventoryID: number;
    bookingDate: string;
    bookingTime: string;
    purchaseDate: string;
    bookingFName: string;
    bookingLName: string;
    bookingPhone: string;
    bookingEmail: string;
    agentsGuestEmail?: string;
    bookingAdults: number;
    bookingChildren: number;
    bookingInfants: number;
    bookingPickUp?: string;
    pickupLocationName: string;
    pickupAddress: string;
    bookingNotes: string;
    companyUniqueID: string;
    isActive: boolean;
    address?: string;
    city?: string;
    stateid: number;
    zip?: string;
    country: number;
    ipaddress?: string;
    latitude: number;
    longitude: number;
    bookingnumber: string;
    id?: string;
    partnerId: number;
    bookingQRCodeImagePath: string;
    isUsed: boolean;
    leadFirstName: string;
    leadLastName: string;
    partnerUserId: string;
    transId: string;
    accountNumber: string;
    accountType: string;
    shippingFirstName?: string;
    shippingLastName?: string;
    shippingAddress?: string;
    shippingCity?: string;
    shippingZip?: string;
    bookingAmountDetail: BookingAmountDetail;
    bookingQRCodeList: BookingQRCodeList[];
    bookingAddonList: string[];
}

export interface BookingAmountDetail {
    id: number;
    bookingId: number;
    tourId: number;
    bookingAmount: number;
    tax: number;
    fee: number;
    discount: number;
    discountId?: string;
    totalCost: number;
    paymentId: number;
    refundAmount: number;
    shoppingCartImagePath: string;
    adultPrice: number;
    childrenPrice: number;
    cancellationReasonID?: string;
    notes?: string;
    discountName?: string;
    discountCode?: string;
    discountType?: string;
    discountPercentage?: string;
}

export interface BookingQRCodeList {
    bookingQRCodeID: number;
    usedDate?: string;
    cancelDate?: string;
    refundDate?: string;
    qrCodeName: string;
    isValid: boolean;
    isUsed: boolean;
    createdBy?: string;
    bookingQRCodeImagePath: string;
}

export interface UpdateBookingDetails {
    reservationBookingId: string;
    bookingCart: {
        bookingId: number;
        companyId: string;
        shipCompanyId: number;
        shipId: number;
        tourId: number;
        bookingDate: string;
        bookingTime: string;
        tourInventoryId: number;
        pickUpLocation: string;
        adults: number;
        children: number;
        infants: number;
        leadFirstName: string;
        leadLastName: string;
        addons: {
            addonId: number;
            addons: number;
        }[];
    }[];
    bookingFirstName: string;
    bookingLastName: string;
    email: string;
    agentsGuestEmail?: string;
    primaryPhoneNumber: string;
    secondaryPhoneNumber: string;
    shippingFirstName: string;
    shippingLastName: string;
    bookingNotes: string;
    address: string;
    city: string;
    zipCode: string;
    countryId: number;
    stateId: number;
    giftCardPIN: string;
    giftCardCode: string;
    discountId: number;
    createdBy: string;
    partnerId: number;
    paymentType: string;
    chargeCreditCard?: {
        cardHolderName: string;
        cardNumber: string;
        cardCode: string;
        expirationDate: string;
    };
}

// export interface BookingCartAmount {
//     totalCost?: number;
//     grandTotal: number;
//     totalTax: number;
//     totalFee: number;
//     bookingCartAmount: {
//         tourId: number;
//         tourName: string;
//         tourTax: number;
//         serviceFee: number;
//         adults: number;
//         adultPrice: number;
//         children: number;
//         childrenPrice: number;
//         infants: number;
//         tax: number;
//         fee: number;
//         bookingAmount: number;
//         discount: number;
//         bookingAddonAmount: number[];
//     }[];
// }

export interface BookingCartAmount {
    id: number;
    bookingId: number;
    tourId: number;
    shoppingCartImagePath: string;
    bookingAmount: number;
    tax: number;
    fee: number;
    discount: number;
    discountId: number | null;
    totalCost: number;
    paymentId: number;
    refundAmount: number;
    adultPrice: number;
    childrenPrice: number;
    cancellationReasonID: number | null;
    notes: string | null;
    adults: number | null;
    children: number | null;
    previousBookingId: number | null;
    discountName: string | null;
    discountCode: string | null;
    discountType: string | null;
    lastTotalCost: number;
    lastRefundAmount: number;
    discountPercentage: number | null;
    isAgent: boolean;
}

export interface TotalBookingAmount {
    grandTotal: number;
    totalTax: number;
    totalFee: number;
    bookingCartAmount: BookingCartAmount[];
}

export interface AddOns {
    addonId: number;
    addons: number;
}

export interface GetBookingAmountDetailCart {
    tourId: number;
    adults: number;
    children: number;
    infants: number;
    addons: AddOns[];
}

export interface GetBookingAmountDetail {
    reservationBookingId: string;
    discountId: number;
    bookingCart: GetBookingAmountDetailCart[];
}

export function toGetBookingAmountDetail({
    updatedBookings,
    discountId,
}: {
    updatedBookings: {
        bookingDetails: BookingDetails;
        additionalDetails: TourInventoryDetails;
    }[];
    discountId: number;
}): GetBookingAmountDetail {
    return {
        reservationBookingId:
            updatedBookings[0].bookingDetails.reservationBookingId,
        discountId: discountId,
        bookingCart: updatedBookings.map((booking) => ({
            bookingId: booking.bookingDetails.bookingID,
            bookingDate: booking.bookingDetails.bookingDate,
            tourInventoryId: booking.bookingDetails.tourInventoryID,
            tourId: booking.bookingDetails.tourID,
            adults: booking.bookingDetails.bookingAdults,
            children: booking.bookingDetails.bookingChildren,
            infants: booking.bookingDetails.bookingInfants,
            addons: [], // not supported
        })),
    };
}

export function toUpdateBookingDetails({
    contactInfo,
    shippingInfo,
    paymentInfo,
    invoiceLater,
    cartItems,
    partnerId,
    discount,
    userId,
    agentEmail,
    isInHouseAgent,
}: {
    contactInfo: ContactInfo;
    shippingInfo: ShippingInfo;
    paymentInfo: PaymentInfo;
    invoiceLater: boolean;
    cartItems: (NewCart | Cart)[];
    partnerId: number;
    discount?: ApiDiscountDetailsResponse;
    userId?: string;
    agentEmail?: string;
    isInHouseAgent?: boolean;
}): UpdateBookingDetails {
    return {
        reservationBookingId: '', // TODO: where this should be coming from
        bookingCart: cartItems.map((item) => {
            return {
                bookingId: 0,
                companyId: item.companyId || '',
                shipCompanyId: item.shipCompanyId || 0,
                shipId: item.shipId || 0,
                tourId: item.tourId || 0,
                bookingDate: item.bookingDate || '',
                bookingTime: item.bookingTime || '',
                tourInventoryId: item.tourInventoryId || 0,
                pickUpLocation: item.pickupLocationId
                    ? `PL-${item.pickupLocationId}`
                    : '',
                adults: item.adults || 0,
                children: item.children || 0,
                infants: item.infants || 0,
                leadFirstName: item.leadFirstName || '',
                leadLastName: item.leadLastName || '',
                addons:
                    item.addonList?.map((addon) => {
                        return {
                            addonId: addon.addonsId || 0,
                            addons: addon.qty || 0,
                        };
                    }) || [],
            };
        }),
        bookingFirstName: contactInfo.firstName || '',
        bookingLastName: contactInfo.lastName || '',
        email: isInHouseAgent
            ? contactInfo.email || ''
            : agentEmail
            ? agentEmail
            : contactInfo.email || '',
        agentsGuestEmail: contactInfo.email ? contactInfo.email : '',
        primaryPhoneNumber: contactInfo.primaryPhoneNumber || '',
        secondaryPhoneNumber: contactInfo.secondaryPhoneNumber || '',
        bookingNotes: contactInfo.requests || '',
        shippingFirstName: shippingInfo.shippingFirstName || '',
        shippingLastName: shippingInfo.shippingLastName || '',
        address: shippingInfo.shippingAddress || '',
        city: shippingInfo.shippingCity || '',
        zipCode: shippingInfo.shippingZipCode || '',
        countryId: shippingInfo.country || 0,
        stateId: shippingInfo.state || 0,
        giftCardPIN: '',
        giftCardCode: '',
        discountId: discount?.discountID || 0,
        createdBy: userId || '100', // The backend needs this to be set to '100' if we're missing the userId
        partnerId: partnerId,
        paymentType: invoiceLater ? 'InvoiceLater' : 'CreditCard',
        chargeCreditCard: invoiceLater
            ? {
                  cardHolderName: '',
                  cardNumber: '',
                  cardCode: '',
                  expirationDate: '',
              }
            : {
                  cardHolderName: paymentInfo.cardHolderName || '',
                  cardNumber: paymentInfo.cardNumber || '',
                  cardCode: paymentInfo.cardCode || '',
                  expirationDate:
                      // TODO: verify that this is the correct format
                      `${paymentInfo.expDateMonth
                          ?.toString()
                          .padStart(2, '0')}${paymentInfo.expDateYear}` || '',
              },
    };
}
// processMonthString(paymentInfo.expDateMonth);
export interface BookingDetailsByNumber {
    bookingID: number;
    orderID: string;
    tourID: number;
    tourName: string;
    adultPrice: number;
    childPrice: number;
    shipCompanyId: number;
    shipCompanyName: string;
    shipId: number;
    shipName: string;
    paymentID: number;
    tourInventoryID: number;
    bookingDate: string;
    bookingTime: string;
    bookingFirstName: string;
    bookingLastName: string;
    bookingPhone: string;
    bookingEmail: string;
    bookingAdults: number;
    bookingChildren: number;
    bookingInfants: number;
    bookingPickUp: string | null;
    pickupLocationName: string;
    pickupAddress: string;
    bookingNotes: string;
    companyUniqueID: string;
    isActive: boolean;
    address: null;
    city: null;
    stateId: number;
    zip: null;
    country: number;
    ipAddress: null;
    latitude: number;
    longitude: number;
    bookingNumber: string;
    id: number | null;
    partnerId: number;
    bookingQRCodeImagePath: string;
    isUsed: boolean;
    leadFirstName: string;
    leadLastName: string;
    partnerUserId: string;
    transId: string;
    accountNumber: string;
    accountType: string;
    shippingFirstName: string | null;
    shippingLastName: string | null;
    shippingAddress: string | null;
    shippingCity: string | null;
    shippingZip: string | null;
    bookingAmountDetail: {
        id: number;
        bookingId: number;
        tourId: number;
        bookingAmount: number;
        tax: number;
        fee: number;
        discount: number;
        discountId: number | null;
        totalCost: number;
        paymentId: number;
        refundAmount: number;
        adultPrice: number;
        childrenPrice: number;
        cancellationReasonID: number;
        notes: string | null;
        discountName: string | null;
        discountCode: string | null;
        discountType: string | null;
        discountPercentage: string | null;
    };
    bookingQRCodeList: [];
    bookingAddonList: [];
}

export interface BookingSummary {
    id: number;
    bookingId: number;
    tourId: number;
    bookingAmount: number;
    tax: number;
    fee: number;
    discount: number;
    discountId: number | null;
    totalCost: number;
    paymentId: number;
    refundAmount: number;
    adultPrice: number;
    childrenPrice: number;
    cancellationReasonID: string | null;
    notes: string | null;
    discountName: string | null;
    discountCode: string | null;
    discountType: string | null;
    discountPercentage: number | null;
}
export interface PassengerInformation {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    shipCompanyName: string;
    shipName: string;
}

export function toModifyBookingDetails(details: {
    generalBookingInfo?: GeneralBookingInfo;
    updatedBookings: {
        bookingDetails: BookingDetails;
        additionalDetails: TourInventoryDetails;
    }[];
    bookingNotes: string;
    passengerInformation?: PassengerInformation;
    userId: string;
}): CompleteBookingDetails {
    return {
        reservationBookingId:
            details.updatedBookings[0].bookingDetails.reservationBookingId, // TODO: where this should be coming from
        bookingCart: details.updatedBookings.map((item) => {
            return {
                bookingId: item.bookingDetails.bookingID || 0,
                companyId: item.additionalDetails.companyUniqueID || '',
                shipCompanyId:
                    item.bookingDetails.shipCompanyId ||
                    item.additionalDetails.shipCompanyId ||
                    null,
                shipCompanyName:
                    item.bookingDetails.shipCompanyName ||
                    item.additionalDetails.shipCompanyName ||
                    '',
                shipId:
                    item.bookingDetails.shipId ||
                    item.additionalDetails.shipId ||
                    null,
                shipName:
                    item.bookingDetails.shipName ||
                    item.additionalDetails.shipName ||
                    '',
                tourId: item.additionalDetails.tourID || 0,
                bookingDate: item.bookingDetails.bookingDate || '',
                bookingTime: item.bookingDetails.bookingTime || '',
                tourInventoryId:
                    item.bookingDetails.tourInventoryID ||
                    item.additionalDetails.tourInventoryID ||
                    0,
                pickUpLocation: item.bookingDetails.bookingPickUp || '',
                adults: item.bookingDetails.bookingAdults || 0,
                children: item.bookingDetails.bookingChildren || 0,
                infants: item.bookingDetails.bookingInfants || 0,
                leadFirstName: item.bookingDetails.leadFirstName || '',
                leadLastName: item.bookingDetails.leadLastName || '',
                addons: [],
            };
        }),
        bookingNotes: details.bookingNotes || '',

        bookingFirstName:
            details.passengerInformation?.firstName ||
            details.generalBookingInfo?.bookingFName ||
            '',
        bookingLastName:
            details.passengerInformation?.lastName ||
            details.generalBookingInfo?.bookingLName ||
            '',
        email: details.generalBookingInfo?.bookingEmail || '', // this is not editable
        agentsGuestEmail:
            details.passengerInformation?.email ||
            details.generalBookingInfo?.agentsGuestEmail ||
            '',
        primaryPhoneNumber:
            details.passengerInformation?.phoneNumber ||
            details.generalBookingInfo?.bookingPhone ||
            '',
        secondaryPhoneNumber: '',
        shippingFirstName: '',
        shippingLastName: '',
        address: details.generalBookingInfo?.address || '',
        city: details.generalBookingInfo?.city || '',
        zipCode: details.generalBookingInfo?.zip || '',
        countryId: details.generalBookingInfo?.countryId || 0,
        stateId: details.generalBookingInfo?.stateId || 2,
        giftCardPIN: '',
        giftCardCode: '',
        discountId: 0,
        createdBy: details.userId || '',
        partnerId: details.generalBookingInfo?.partnerId || 0,
        paymentType: 'CreditCard', // TODO: this needs to be pulled from the API (its not currently being returned)
        chargeCreditCard: {
            cardHolderName: '',
            cardNumber: '',
            cardCode: '',
            expirationDate: '',
        },
    };
}

export interface GeneralBookingInfo {
    reservationBookingId: string;
    bookingFName: string;
    bookingLName: string;
    bookingEmail: string;
    bookingPhone: string;
    bookingDate: string;
    purchaseDate: string;
    bookingId: number;
    bookingAmount: BookingCartAmount;
    agentsGuestEmail?: string;
    isActive: boolean;
    partnerId: number;
    address: string;
    city: string;
    zip: string;
    countryId: number;
    stateId: number;
    accountType: string;
}

export function getGeneralBookingInfo(
    reservationBookingId: string,
    bookingDetails: BookingDetails,
    bookingAmount: BookingCartAmount
): GeneralBookingInfo {
    return {
        reservationBookingId: reservationBookingId,
        bookingFName: bookingDetails.bookingFName || '',
        bookingLName: bookingDetails.bookingLName || '',
        bookingEmail: bookingDetails.bookingEmail || '',
        bookingPhone: bookingDetails.bookingPhone || '',
        purchaseDate: bookingDetails.purchaseDate || '',
        bookingId: bookingDetails.bookingID || 0,
        bookingDate: bookingDetails.bookingDate || '',
        bookingAmount: bookingAmount,
        agentsGuestEmail: bookingDetails.agentsGuestEmail || '',
        isActive: bookingDetails.isActive || false,
        partnerId: bookingDetails.partnerId || 0,
        address: bookingDetails.address || '',
        city: bookingDetails.city || '',
        stateId: bookingDetails.stateid || 0,
        zip: bookingDetails.zip || '',
        countryId: bookingDetails.country || 0,
        accountType: bookingDetails.accountType,
    };
}
