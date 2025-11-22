//  Record<
// string,
// {
//     name: string;
//     route: string;
//     pages: Record<string, { name: string; route: string; pageFeatures?: string }>;
// }
// >
export const Features = {
    guestBooking: {
        name: 'Guest_Booking',
        route: '',
        pages: {
            overview: {
                name: 'Overview',
                route: '',
                features: {
                    qrCode: {
                        name: 'QrCode',
                    },
                },
            },
            manage: {
                name: 'Manage',
                route: '',
                features: {
                    qrCode: {
                        name: 'QrCode',
                    },
                },
            },
        },
    },
};
