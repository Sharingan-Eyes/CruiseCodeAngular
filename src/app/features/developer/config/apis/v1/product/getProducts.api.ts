import { IApiInformation } from '../../api-information.type';
import { CommonErrors } from '../common';

const GetProductsRequest = {
    supplierId: '72aca93d-62a8-48e8-abf5-9814dc7604ae',
};

const GetProductsResponse = [
    {
        id: '1',
        internalName: 'Glacier Point Wilderness Safari',
        reference: 'tour1',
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
                    'This wilderness expedition to the spectacular Davidson Glacier immerses you in the abundant natural beauty of Alaska, leading you through fjords, rain forests, vibrant wildflowers, and towering mountains. Kick off the tour with a sublime cruise down the Lynn Canal, followed by a mellow hike to your canoe that will bring you face to face with the stunning Davidson Glacier. Wrap up the adventure with a picnic lunch on the beach before the return cruise back to town.',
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
                                original: 241,
                                retail: 241,
                                net: 241,
                                currency: 'USD',
                                currencyPrecision: 2,
                                includedTaxes: [
                                    {
                                        name: 'Adult Tax',
                                        retail: 12.05,
                                        net: 12.05,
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
                                original: 241,
                                retail: 241,
                                net: 241,
                                currency: 'USD',
                                currencyPrecision: 2,
                                includedTaxes: [
                                    {
                                        name: 'Child Tax',
                                        retail: 12.05,
                                        net: 12.05,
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
];

export const GetProducts: IApiInformation = {
    path: 'ConnectProduct/GetProducts',
    order: 1,
    description: 'Get a list of products associated to a supplier',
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
                description: 'Successfully retrieved product list',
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
    ],
    samples: {
        request: GetProductsRequest,
        response: GetProductsResponse,
    },
    additionalNotes: '',
};
