export interface TourImage {
    id: number;
    imagePath: string;
    position: string;
    shoppingCartImagePath: string | null;
    isHeader: string | null;
    isShoppingCart: boolean;
}

export interface TourItinerary {
    orderNo: number;
    description: string;
    transportationType: string;
    time: string; // "35 minutes"
}

export interface TourDetails {
    tourId: number;
    tourCode: string;
    tourName: string;
    description: string;
    adultPrice: number;
    childPrice: number;
    physicalLevel: string;
    duration: string; // "03:30:00",
    salesTax: number;
    serviceFee: number;
    isLiabilityReleaseRequired: boolean;
    isParticipantCannotBePregnant: boolean;
    isParticipantCannotHaveaBackInjury: boolean;
    shortDescription: string;
    whatsIncluded: string;
    whatsNotIncluded: string;
    shoppingCartImagePath: string;
    tourImageList: TourImage[];
    tourItineraryList: TourItinerary[];
    faqCategoryList: FaqCategoryListItem[];
    minWeight: number;
    maxWeight: number;
    minHeight: number;
    minAge: number;
    defaultMeasurementUnit: string;
    companyUniqueID: string | null;
}

export interface TourInventory {
    tourInventoryID: number;
    tourInventoryDate: string;
    tourName: string;
    duration: string;
    physicalLevel: string;
    adultPrice: string;
    description: string;
    shortDescription: string;
    shortDuration: string;
    portName: string;
    shoppingCartImagePath: string;
    totalRating: number;
    averageRating: number;
    showMore?: boolean;
    companyUniqueID: string;
}

export interface TourInventoryDetails {
    tourInventoryID: number;
    companyUniqueID: string;
    tourID: number;
    tourName: string;
    description: string;
    shoppingCartImagePath: string;
    adultPrice: number;
    childPrice: number;
    physicalLevel: string;
    salesTax: number;
    isLiabilityReleaseRequired: boolean;
    isParticipantCannotBePregnant: boolean;
    isParticipantCannotHaveaBackInjury: boolean;
    tourServiceRefundPolicyId: number;
    shortDescription: string;
    whatsIncluded: string;
    whatsNotIncluded: string;
    shipCompanyId: number;
    shipCompanyName: string | null;
    shipId: number;
    shipName: string | null;
    tourInventoryDate: string; // "2023-06-11T00:00:00",
    tourInventoryTime: string; // "10:30:00",
    tourInventoryAllocatedSeats: number;
    portId: number;
    portName: string;
    partnerId: number;
    partnerName: string | null;
    shipInfo: string | null;
    shipInfoId: string | null;
    shipDataSource: string | null;
    pickupLocationID: number;
    pickupLocationName: string;
    pickupAddress: string;
    latitude: string;
    longitude: string;
}

export interface TourReview {
    name: string;
    email: string;
    review: string;
    rating: number;
}

export interface TourReviewsCount {
    rating1: number;
    rating2: number;
    rating3: number;
    rating4: number;
    rating5: number;
    totalReview: number;
    ratingAvg: number;
}

export interface TourTimes {
    tourInventoryTime: string; // "10:00:00"
    tourInventoryId: number;
    availableSeats: number;
    tourInventoryAllocatedSeats: number;
}

export interface FaqCategoryListItem {
    tourFaqCategoryId: number;
    companyId: string;
    categoryId: number;
    tourId: number;
    isActive: boolean;
    createdDate: string;
    question: string;
    answer: string;
    questionAnswersList: FAQQuestionItem[];
}

export interface FAQCategory {
    faqCategoryId: number;
    companyId: string;
    categoryName: string;
    isActive: boolean;
    createdDate: Date;
    isGeneral: boolean;
    questionAnswers: FAQQuestionItem[];
}
export interface FAQQuestionItem {
    faqQuestionAnswerId: number;
    companyId: string;
    question: string;
    answer: string;
    categoryId: number;
    isActive: boolean;
    createdDate: Date;
}
