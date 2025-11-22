import { IApiInformation } from '../../api-information.type';
import { CommonErrors } from '../common';

const GetShipListResponse = [
    {
        shipCompanyId: 1,
        shipCompanyName: 'Carnival Cruise Line',
        shipId: 65,
        shipName: 'Carnival Radiance',
    },
    {
        shipCompanyId: 1,
        shipCompanyName: 'Carnival Cruise Line',
        shipId: 50,
        shipName: 'Carnival Luminosa',
    },
    {
        shipCompanyId: 2,
        shipCompanyName: 'Crystal Cruises',
        shipId: 29,
        shipName: 'Crystal Endeavor',
    },
    {
        shipCompanyId: 2,
        shipCompanyName: 'Crystal Cruises',
        shipId: 4,
        shipName: 'Crystal Serenity',
    },
];

export const GetShipList: IApiInformation = {
    path: 'ConnectBooking/GetShipList',
    order: 1,
    description: 'Returns all ships for the API key.',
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
                description: 'Successfully retrieved the ship list',
            },
        },
        error: CommonErrors,
    },
    request: [],
    samples: {
        response: GetShipListResponse,
    },
};
