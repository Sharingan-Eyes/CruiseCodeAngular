import { IApiInformation } from '../../api-information.type';
import { CommonErrors } from '../common';

const GetBookingRequest = {
    bookingUuid: '1234',
};

const GetBookingResponse = {
    orderId: '1EFB7A24-589C-4C8F-B2B9-0913043B8AB4',
    uuid: '1234',
    testMode: false,
    resellerReference: '',
    supplierReference: '72ACA93D-62A8-48E8-ABF5-9814DC7604AE',
    status: 'CONFIRMED',
    utcCreatedAt: '2022-09-28T23:57:34.717',
    utcUpdatedAt: null,
    utcExpiresAt: null,
    utcRedeemedAt: null,
    utcConfirmedAt: null,
    productId: '6',
    product: {
        id: '6',
        internalName: 'Sled Dog Adventure in Skagway',
        reference: 'tour6',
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
                    'Immerse yourself in the wondrous world of dog mushing! After the bus ride to camp, you will board our 4x4 military vehicle for a wild ride up the mountain where you will be greeted by mushers and several ecstatic Alaskan huskies! Then enjoy a summer sled ride on our custom-built sleds, where you will cruise through the forest, being towed by these professional athletes. After, learn about the history of dog mushing and soak up some puppy love before perusing our gift shop and returning to town.',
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
                                        retail: 8,
                                        net: 8,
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
                                original: 180,
                                retail: 180,
                                net: 180,
                                currency: 'USD',
                                currencyPrecision: 2,
                                includedTaxes: [
                                    {
                                        name: 'Child Tax',
                                        retail: 7.2,
                                        net: 7.2,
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
            'Immerse yourself in the wondrous world of dog mushing! After the bus ride to camp, you will board our 4x4 military vehicle for a wild ride up the mountain where you will be greeted by mushers and several ecstatic Alaskan huskies! Then enjoy a summer sled ride on our custom-built sleds, where you will cruise through the forest, being towed by these professional athletes. After, learn about the history of dog mushing and soak up some puppy love before perusing our gift shop and returning to town.',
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
                                retail: 8,
                                net: 8,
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
                        original: 180,
                        retail: 180,
                        net: 180,
                        currency: 'USD',
                        currencyPrecision: 2,
                        includedTaxes: [
                            {
                                name: 'Child Tax',
                                retail: 7.2,
                                net: 7.2,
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
    availabilityId: '7384',
    availability: {
        id: '7384',
        productId: '6',
        localDateTimeStart: '2022-05-11T08:30:00',
        localDateTimeEnd: '2022-05-11T11:45:00',
        allDay: false,
        available: true,
        status: 0,
        vacancies: 7,
        capacity: 24,
        maxUnits: 24,
        utcCutoffAt: '2022-05-11T06:30:00',
        openingHours: {
            from: '5/11/2022 8:30:00 AM',
            to: '5/11/2022 11:45:00 AM',
        },
    },
    contact: {
        fullName: 'John Doe',
        firstName: 'John',
        lastName: 'Doe',
        emailAddress: 'johndoe@gmail.com',
        phoneNumber: '1234567890',
        locales: [],
        postalCode: null,
        country: '0',
        notes: null,
    },
    notes: '',
    deliveryMethods: [],
    voucher: null,
    unitItems: [
        {
            uuid: '1234',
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
                fullName: 'John Doe',
                firstName: 'John',
                lastName: 'Doe',
                emailAddress: 'johndoe@gmail.com',
                phoneNumber: '1234567890',
                locales: [],
                postalCode: null,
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
        {
            uuid: '1234',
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
                fullName: 'John Doe',
                firstName: 'John',
                lastName: 'Doe',
                emailAddress: 'johndoe@gmail.com',
                phoneNumber: '1234567890',
                locales: [],
                postalCode: null,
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
};

export const GetBooking: IApiInformation = {
    path: 'ConnectBooking/GetBooking',
    order: 2,
    description: 'Get booking information for the given booking id',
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
            fieldName: 'bookingUuid',
            fieldType: 'string',
            required: true,
            example: '1234',
            notes: 'Pass a bookingUuid to retrieve information for a specific booking.',
        },
    ],
    samples: {
        request: GetBookingRequest,
        response: GetBookingResponse,
    },
    additionalNotes: '',
};
