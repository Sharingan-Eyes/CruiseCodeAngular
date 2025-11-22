import { formatDate } from '@angular/common';
import { IApiInformation } from '../../api-information.type';
import { CommonErrors } from '../common';

const GetAvailabilitiesRequest = {
    supplierId: '72aca93d-62a8-48e8-abf5-9814dc7604ae',
    productId: '1',
    startDate: formatDate(new Date(), 'yyyy-MM-dd', 'en-US'),
    endDate: formatDate(new Date(), 'yyyy-MM-dd', 'en-US'),
};

const GetAvailabilitiesResponse = [
    {
        id: '16665',
        productId: '3',
        localDateTimeStart: '2024-01-12T08:00:00',
        localDateTimeEnd: '2024-01-12T11:30:00',
        allDay: false,
        available: true,
        status: 0,
        vacancies: 20,
        capacity: 20,
        maxUnits: 20,
        utcCutoffAt: '2024-01-12T06:00:00',
        openingHours: {
            from: '1/12/2024 8:00:00 AM',
            to: '1/12/2024 11:30:00 AM',
        },
    },
    {
        id: '16666',
        productId: '3',
        localDateTimeStart: '2024-01-12T10:30:00',
        localDateTimeEnd: '2024-01-12T14:00:00',
        allDay: false,
        available: true,
        status: 0,
        vacancies: 20,
        capacity: 20,
        maxUnits: 20,
        utcCutoffAt: '2024-01-12T08:30:00',
        openingHours: {
            from: '1/12/2024 10:30:00 AM',
            to: '1/12/2024 2:00:00 PM',
        },
    },
];

export const GetAvailabilities: IApiInformation = {
    path: 'ConnectBooking/GetAvailabilities',
    order: 3,
    description: 'Get product availability for the specified date range',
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
                description:
                    'Successfully retrieved product availability information',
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
        {
            fieldName: 'shipCompanyId',
            fieldType: 'number',
            required: false,
            example: '1',
            notes: 'Pass a shipCompanyId if you want to see information associated to a specific ship company. Omit or set to null to return information for all ship companies.',
        },
        {
            fieldName: 'shipId',
            fieldType: 'number',
            required: false,
            example: '1',
            notes: 'Pass a shipId if you want to see information associated to a specific ship. Omit or set to null to return information for all ships.',
        },
        {
            fieldName: 'portId',
            fieldType: 'number',
            required: false,
            example: '1',
            notes: 'Pass a portId if you want to see information associated to a specific port. Omit or set to null to return information for all ports.',
        },
    ],
    samples: {
        request: GetAvailabilitiesRequest,
        response: GetAvailabilitiesResponse,
    },
    additionalNotes: '',
};
