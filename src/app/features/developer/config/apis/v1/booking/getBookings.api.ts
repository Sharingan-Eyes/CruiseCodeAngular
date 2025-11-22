import { formatDate } from '@angular/common';
import { IApiInformation } from '../../api-information.type';
import { CommonErrors } from '../common';

const GetBookingsRequest = {
    supplierId: '72aca93d-62a8-48e8-abf5-9814dc7604ae',
    startDate: formatDate(new Date(), 'yyyy-MM-dd', 'en-US'),
    endDate: formatDate(new Date(), 'yyyy-MM-dd', 'en-US'),
    productId: '1',
};

const GetBookingsResponse = [
    {
        orderId: '4CC015F1-B29E-4123-ACF9-F70EF8ED6754',
        uuid: '5987',
        testMode: false,
        resellerReference: '',
        supplierReference: '72ACA93D-62A8-48E8-ABF5-9814DC7604AE',
        status: 'CONFIRMED',
        utcCreatedAt: '2024-02-29T21:05:50.193',
        utcUpdatedAt: null,
        utcExpiresAt: null,
        utcRedeemedAt: null,
        utcConfirmedAt: null,
        productId: '3',
        product: {
            id: '3',
            internalName: 'Chilkoot Horseback Adventure',
            reference: 'tour3',
            locale: 'US',
            timeZone: 'Alaska Standard Time',
            allowFreeSale: false,
            instantConfirmation: true,
            instantDelivery: true,
            availabilityRequired: true,
            availabilityType: 'START_TIME',
            deliveryFormats: ['QRCODE'],
            deliveryMethods: ['VOUCHER'],
            redemptionMethod: 'MANIFEST',
            options: [
                {
                    id: '1',
                    defaultOption: true,
                    internalName:
                        'Escape the crowds and discover Dyea Valley just as the pioneers did—on horseback! Enjoy a serene horseback ride through the Klondike Gold Rush National Historic Park. Your guide will entertain and inform you of the history of the gold rush while you marvel at the majestic mountains, trees, and Alaskan wildflowers. You will even amble by a cemetery and the ghost town of Dyea. Conclude the tour with a delicious Alaskan salmon pate snack with your group as you reflect on the majestic experience.',
                    reference: '',
                    availablitiyLocalStartTimes: [],
                    cancellationCuttoff:
                        'This tour service is 100% refundable up until 7 days prior to departure time at which point it will be eligible for a 50% refund until 24 hours prior to departure, at which point it is non-refundable.',
                    cancellationCuttoffAmount: 7,
                    cancellationCuttoffUnit: 'day',
                    requiredContactFields: [
                        'firstName',
                        'lastName',
                        'phoneNumber',
                        'emailAddress',
                    ],
                    restrictions: {
                        minUnits: 1,
                        maxUnits: 4,
                    },
                    units: [
                        {
                            id: '1',
                            internalName: 'Adult',
                            reference: '',
                            type: 'ADULT',
                            requiredContactFields: [
                                'firstName',
                                'lastName',
                                'phoneNumber',
                                'emailAddress',
                            ],
                            restrictions: {
                                minAge: 18,
                                maxAge: 65,
                                idRequired: false,
                                minQuantity: 1,
                                maxQuantity: 24,
                                paxCount: 1,
                                accompaniedBy: ['NO-ONE'],
                            },
                            pricings: [
                                {
                                    original: 200,
                                    retail: 200,
                                    net: 200,
                                    currency: 'USD',
                                    currencyPrecision: 2,
                                    includedTaxes: [
                                        {
                                            name: 'Adult Tax',
                                            retail: 10,
                                            net: 10,
                                        },
                                    ],
                                },
                            ],
                        },
                        {
                            id: '2',
                            internalName: 'Child',
                            reference: '',
                            type: 'CHILD',
                            requiredContactFields: [
                                'firstName',
                                'lastName',
                                'phoneNumber',
                                'emailAddress',
                            ],
                            restrictions: {
                                minAge: 1,
                                maxAge: 17,
                                idRequired: false,
                                minQuantity: 1,
                                maxQuantity: 24,
                                paxCount: 1,
                                accompaniedBy: ['1'],
                            },
                            pricings: [
                                {
                                    original: 189,
                                    retail: 189,
                                    net: 189,
                                    currency: 'USD',
                                    currencyPrecision: 2,
                                    includedTaxes: [
                                        {
                                            name: 'Child Tax',
                                            retail: 9.45,
                                            net: 9.45,
                                        },
                                    ],
                                },
                            ],
                        },
                    ],
                },
            ],
            defaultCurrency: 'USD',
            pricingPer: 'UNIT',
        },
        optionId: '1',
        option: {
            id: '1',
            defaultOption: true,
            internalName:
                'Escape the crowds and discover Dyea Valley just as the pioneers did—on horseback! Enjoy a serene horseback ride through the Klondike Gold Rush National Historic Park. Your guide will entertain and inform you of the history of the gold rush while you marvel at the majestic mountains, trees, and Alaskan wildflowers. You will even amble by a cemetery and the ghost town of Dyea. Conclude the tour with a delicious Alaskan salmon pate snack with your group as you reflect on the majestic experience.',
            reference: '',
            availablitiyLocalStartTimes: [],
            cancellationCuttoff:
                'This tour service is 100% refundable up until 7 days prior to departure time at which point it will be eligible for a 50% refund until 24 hours prior to departure, at which point it is non-refundable.',
            cancellationCuttoffAmount: 7,
            cancellationCuttoffUnit: 'day',
            requiredContactFields: [
                'firstName',
                'lastName',
                'phoneNumber',
                'emailAddress',
            ],
            restrictions: {
                minUnits: 1,
                maxUnits: 4,
            },
            units: [
                {
                    id: '1',
                    internalName: 'Adult',
                    reference: '',
                    type: 'ADULT',
                    requiredContactFields: [
                        'firstName',
                        'lastName',
                        'phoneNumber',
                        'emailAddress',
                    ],
                    restrictions: {
                        minAge: 18,
                        maxAge: 65,
                        idRequired: false,
                        minQuantity: 1,
                        maxQuantity: 24,
                        paxCount: 1,
                        accompaniedBy: ['NO-ONE'],
                    },
                    pricings: [
                        {
                            original: 200,
                            retail: 200,
                            net: 200,
                            currency: 'USD',
                            currencyPrecision: 2,
                            includedTaxes: [
                                {
                                    name: 'Adult Tax',
                                    retail: 10,
                                    net: 10,
                                },
                            ],
                        },
                    ],
                },
                {
                    id: '2',
                    internalName: 'Child',
                    reference: '',
                    type: 'CHILD',
                    requiredContactFields: [
                        'firstName',
                        'lastName',
                        'phoneNumber',
                        'emailAddress',
                    ],
                    restrictions: {
                        minAge: 1,
                        maxAge: 17,
                        idRequired: false,
                        minQuantity: 1,
                        maxQuantity: 24,
                        paxCount: 1,
                        accompaniedBy: ['1'],
                    },
                    pricings: [
                        {
                            original: 189,
                            retail: 189,
                            net: 189,
                            currency: 'USD',
                            currencyPrecision: 2,
                            includedTaxes: [
                                {
                                    name: 'Child Tax',
                                    retail: 9.45,
                                    net: 9.45,
                                },
                            ],
                        },
                    ],
                },
            ],
        },
        cancellable: true,
        cancellation: null,
        freesale: false,
        availabilityId: '16827',
        availability: {
            id: '16827',
            productId: '3',
            localDateTimeStart: '2024-03-06T08:00:00',
            localDateTimeEnd: '2024-03-06T11:30:00',
            allDay: false,
            available: true,
            status: 0,
            vacancies: 19,
            capacity: 20,
            maxUnits: 20,
            utcCutoffAt: '2024-03-06T06:00:00',
            openingHours: {
                from: '3/6/2024 8:00:00 AM',
                to: '3/6/2024 11:30:00 AM',
            },
        },
        contact: {
            fullName: 'jacob youakim',
            firstName: 'jacob',
            lastName: 'youakim',
            emailAddress: 'jacobyouakim@gmail.com',
            phoneNumber: '9528470308',
            locales: [],
            postalCode: '',
            country: '0',
            notes: null,
        },
        notes: 'testApi',
        deliveryMethods: [],
        voucher: null,
        unitItems: [
            {
                uuid: '5987',
                resellerReference: null,
                supplierReference: '72ACA93D-62A8-48E8-ABF5-9814DC7604AE',
                unitId: 'adult',
                unit: {
                    id: 'adult',
                    internalName: 'adult',
                    reference: 'adult',
                    type: 'ADULT',
                    requiredContactFields: [],
                    restrictions: {
                        minAge: 18,
                        maxAge: 100,
                        idRequired: false,
                        minQuantity: null,
                        maxQuantity: null,
                        paxCount: 1,
                        accompaniedBy: [],
                    },
                    pricings: [],
                },
                status: 'CONFIRMED',
                utcRedeemedAt: null,
                contact: {
                    fullName: 'john doe',
                    firstName: 'john',
                    lastName: 'doe',
                    emailAddress: 'johndoe@gmail.com',
                    phoneNumber: '1234567890',
                    locales: [],
                    postalCode: '',
                    country: '0',
                    notes: null,
                },
                ticket: {
                    redemptionMethod: 'MANIFEST',
                    utcRedeemedAt: null,
                    deliveryOptions: [
                        [
                            {
                                item1: 'deliveryFormat',
                                item2: 'QRCODE',
                            },
                            {
                                item1: 'deliveryValue',
                                item2: '',
                            },
                        ],
                    ],
                },
            },
        ],
    },
];

export const GetBookings: IApiInformation = {
    path: 'ConnectBooking/GetBookings',
    order: 1,
    description: 'Get list of bookings that fulfill the passed-in criteria',
    httpMethod: 'GET',
    headers: [
        {
            fieldName: 'Connect-ApiKey',
            fieldType: 'string',
            required: true,
            example: 'asdfd:asdfg1234',
        },
    ],
    response: {
        success: {
            '200': {
                description: 'Successfully retrieved booking information',
            },
        },
        error: {
            ...CommonErrors,
            '400': {
                description:
                    'Incorrect/missing information from request payload.',
            },
        },
    },
    request: [
        {
            fieldName: 'supplierId',
            fieldType: 'string',
            required: true,
            example: '72aca93d-62a8-48e8-abf5-9814dc7604ae',
            notes: 'Pass a supplierId from the list of authorized suppliers to retrieve all products associated with the supplier.',
        },
        {
            fieldName: 'startDate',
            fieldType: 'string',
            required: true,
            example: formatDate(new Date(), 'yyyy-MM-dd', 'en-US'),
            notes: "Start of date range in 'yyyy-MM-dd' format.",
        },
        {
            fieldName: 'endDate',
            fieldType: 'string',
            required: true,
            example: formatDate(new Date(), 'yyyy-MM-dd', 'en-US'),
            notes: "End of date range in 'yyyy-MM-dd' format.",
        },
        {
            fieldName: 'productId',
            fieldType: 'string',
            required: false,
            example: '1',
            notes: 'Pass a productId if you want to see information about the specific product. Omit or set to null to return information for all products.',
        },
    ],
    samples: {
        request: GetBookingsRequest,
        response: GetBookingsResponse,
    },
    additionalNotes: '',
};
