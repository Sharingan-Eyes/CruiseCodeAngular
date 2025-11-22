import { IApiInformation } from '../../api-information.type';
import { CommonErrors } from '../common';

const CancelBookingRequest = {
    bookingUuid: '1234',
    notes: 'Booking cancelled due to bad weather',
    cancelledBy: 'John Doe',
};

const CancelBookingResponse = {};

export const CancelBooking: IApiInformation = {
    path: 'ConnectBooking/CancelBooking',
    order: 6,
    description: 'Cancels an existing booking',
    httpMethod: 'POST',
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
                description: 'Successfully cancelled a booking',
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
            notes: 'Identifier for the booking to be cancelled',
        },
        {
            fieldName: 'notes',
            fieldType: 'string',
            required: true,
            example: 'Booking cancelled due to bad weather.',
            notes: 'Notes on why the booking was cancelled',
        },
        {
            fieldName: 'cancelledBy',
            fieldType: 'string',
            required: true,
            example: 'John Doe',
            notes: 'Who cancelled the booking',
        },
    ],
    samples: {
        request: CancelBookingRequest,
        response: CancelBookingResponse,
    },
    additionalNotes: '',
};
