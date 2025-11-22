import { CancelBooking } from './cancelBooking.api';
import { CreateBooking } from './createBooking.api';
import { GetAvailabilities } from './getAvailabilities.api';
import { GetBooking } from './getBooking.api';
import { GetBookings } from './getBookings.api';
import { GetOrder } from './getOrder.api';
import { GetShipList } from './getShipList.api';
import { UpdateBooking } from './updateBooking.api';

export const Booking = {
    displayName: 'Booking',
    description: 'This set of API handles all booking related operations',
    paths: {
        getBooking: GetBooking,
        getBookings: GetBookings,
        getOrder: GetOrder,
        createBooking: CreateBooking,
        updateBooking: UpdateBooking,
        cancelBooking: CancelBooking,
        getAvailabilities: GetAvailabilities,
        getShipList: GetShipList,
    },
};
