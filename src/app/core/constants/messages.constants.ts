export const ConfirmationDialogMessages = {
    general: {
        unsavedChanges: {
            title: 'You have unsaved changes',
            description:
                'Are you sure you want to leave this page? Changes you made will not be saved.',
            buttons: {
                cancel: 'Cancel',
                leave: 'Leave',
            },
        },
    },
    b2c: {
        manageBooking: {
            cancelOrder: {
                title: 'Are you sure you want to cancel the order?',
                description:
                    'All seats will be released and rebooking is Not guaranteed',
                buttons: {
                    backToBooking: 'Back to Booking',
                    cancelOrderAnyways: 'Cancel Order Anyways',
                },
            },
            modifyBooking: {
                title: 'Are you sure you want to modify the order?',
                description: '',
                buttons: {
                    backToBooking: 'Back to Booking',
                    saveOrder: 'Save Order',
                },
            },
            removeTour: {
                title: 'Are you sure you want to remove this tour?',
                description:
                    'All seats will be released and rebooking is Not guaranteed',
                buttons: {
                    backToBooking: 'Back to Booking',
                    removeTour: 'Remove Tour',
                },
            },
        },
        profile: {
            updateProfile: {
                title: 'Are you sure you want to update your profile?',
                description:
                    'Once you update your profile, you will lose the older information.',

                buttons: {
                    cancel: 'Cancel',
                    saveChanges: 'Save Changes',
                },
            },
        },
        payments: {
            removePaymentMethod: {
                title: 'Are you sure you want to remove this card?',
                description: '',
                buttons: {
                    cancel: 'Cancel',
                    removeCard: 'Remove Card',
                },
            },
        },
        excursions: {
            writeReview: {
                title: 'To write a review, you must be logged in.',
                description:
                    'Please login or create an account to write your review.',
                buttons: {
                    cancel: 'Cancel',
                    loginSignUp: 'Login/Signup',
                },
            },
        },
    },
    agent: {
        manageBooking: {
            cancelOrder: {
                title: 'Are you sure you want to cancel the order?',
                description:
                    'All seats will be released and rebooking is Not guaranteed',
                buttons: {
                    backToBooking: 'Back to Booking',
                    cancelOrderAnyways: 'Cancel Order Anyways',
                },
            },
            modifyBooking: {
                title: 'Are you sure you want to modify the order?',
                description: '',
                buttons: {
                    backToBooking: 'Back to Booking',
                    saveOrder: 'Save Order',
                },
            },
            removeTour: {
                title: 'Are you sure you want to remove this tour?',
                description:
                    'All seats will be released and rebooking is Not guaranteed',
                buttons: {
                    backToBooking: 'Back to Booking',
                    removeTour: 'Remove Tour',
                },
            },
        },
        profile: {
            updateProfile: {
                title: 'Are you sure you want to update your profile?',
                description:
                    'Once you update your profile, you will lose the older information.',
                buttons: {
                    cancel: 'Cancel',
                    saveChanges: 'Save Changes',
                },
            },
            removeUser: {
                title: 'Are you sure you want to remove this user?',
                description:
                    'Once the agent is removed, you will have to add them back to see them in this list again.',
                buttons: {
                    cancel: 'Cancel',
                    removeUser: 'Remove User',
                },
            },
            reaactivateUser: {
                title: 'Are you sure you want to reactivate this user?',
                description: '',
                buttons: {
                    cancel: 'Cancel',
                    removeUser: 'Reactivate User',
                },
            },
        },
    },
    cruiseCodeAdmin: {
        deleteFeature: {
            delete: {
                title: 'Are you sure you want to delete the feature?',
                description:
                    'The feature will be deleted and not be able to be restored',
                buttons: {
                    backToFeatures: 'Cancel',
                    deleteFeature: 'Delete Feature',
                },
            },
        },
        deletePage: {
            delete: {
                title: 'Are you sure you want to delete the page?',
                description:
                    'The page will be deleted and not be able to be restored',
                buttons: {
                    backToFeatures: 'Cancel',
                    deletePage: 'Delete Page',
                },
            },
        },
        deletePageFeature: {
            delete: {
                title: 'Are you sure you want to delete the page feature?',
                description:
                    'The page feature will be deleted and not be able to be restored',
                buttons: {
                    backToFeatures: 'Cancel',
                    deletePageFeature: 'Delete Page Feature',
                },
            },
        },
    },
    public: {
        bookingConfirmation: {
            resendEmailSuccess: {
                title: 'Success',
                description: 'Email sent Successfully',
                buttons: {
                    close: 'Close',
                },
            },
        },
    },
};

export const ErrorDialogMessages = {
    general: {
        catchAll: {
            title: 'Something went wrong',
            description: 'Please try again later',
            buttons: {
                close: 'Close',
            },
        },
    },
    agent: {
        profile: {
            editIncompleteProfile: {
                title: 'Incomplete profile',
                description: 'Please fill out all required fields.',
                buttons: {
                    close: 'Close',
                },
            },
            updateProfileError: {
                title: 'Unable to update profile',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            addAgentCompanyUser: {
                title: 'Unable to add user',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            getAgentProfile: {
                title: 'Unable to get user',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            getAgentMappedUsersList: {
                title: 'Unable to get mapped users list',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            deleteAgentMappedUser: {
                title: 'Unable to delete mapped user',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            setUserAgentMappingActive: {
                title: 'Unable to set mapped user active',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
        },
        manageBooking: {
            loadBookingError: {
                title: 'Failed to load booking',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            modifyBooking: {
                title: 'Failed to modify booking',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            modifyBookingIncompleteForm: {
                title: 'Missing Information',
                description: 'Please fill out all required fields.',
                buttons: {
                    close: 'Close',
                },
            },
            modifyBookingVoidEligible: {
                title: 'Failed to modify booking',
                description:
                    'This booking cannot be modified online. Please contact our staff to modify the booking.',
                buttons: {
                    close: 'Close',
                },
            },
            cancelBooking: {
                title: 'Failed to cancel booking',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            errorEmailSend: {
                title: 'Error resending Email',
                description: '',
                buttons: {
                    close: 'Close',
                },
            },
            priceChange: {
                title: 'Unable to update booking',
                description:
                    'We are sorry.  At least one item in this order has a new price.  You may not increase the number of participants on this booking: please make a new booking to accommodate the additional guests needed.',
                buttons: {
                    close: 'Close',
                },
            },
            calculateEstimatedRefundAmount: {
                title: 'Failed to calculate estimated refund amount',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            getAgentBookingList: {
                title: 'Failed to get agent booking list',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            submitUpdateBookingWithCreditCardInfo: {
                title: 'Failed to update booking with credit card info',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
        },
        dashboard: {
            loadDashboardData: {
                title: 'Failed to load dashboard data',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
        },
        statements: {
            getStatementList: {
                title: 'Failed to get statement list',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            getStatementDetail: {
                title: 'Failed to get statement detail',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
        },
    },
    b2c: {
        profile: {
            editIncompleteProfile: {
                title: 'Incomplete profile',
                description: 'Please fill out all required fields.',
                buttons: {
                    close: 'Close',
                },
            },
            updateProfileError: {
                title: 'Unable to update profile',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            getProfileError: {
                title: 'Unable to get profile',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
        },
        bookingOVerview: {
            loadBookingsError: {
                title: 'Failed to load bookings',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
        },
        manageBooking: {
            loadBookingError: {
                title: 'Failed to load booking',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            modifyBooking: {
                title: 'Failed to modify booking',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            modifyBookingVoidEligible: {
                title: 'Failed to modify booking',
                description:
                    'This booking cannot be modified online. Please contact our staff to modify the booking.',
                buttons: {
                    close: 'Close',
                },
            },
            modifyBookingIncompleteForm: {
                title: 'Missing Information',
                description: 'Please fill out all required fields.',
                buttons: {
                    close: 'Close',
                },
            },
            cancelBooking: {
                title: 'Failed to cancel booking',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
        },
        payments: {
            editPaymentMethodIncompleteForm: {
                title: 'Missing Information',
                description: 'Please fill out all required fields.',
                buttons: {
                    close: 'Close',
                },
            },
            editPaymentMethodError: {
                title: 'Unable to edit Payment Method',
                description: 'Please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            addNewPaymentMethodIncompleteForm: {
                title: 'Missing Information',
                description: 'Please fill out all required fields.',
                buttons: {
                    close: 'Close',
                },
            },
            addNewPaymentMethodError: {
                title: 'Unable to add new Payment Method',
                description: 'Please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            deletePaymentMethodError: {
                title: 'Unable to delete Payment Method',
                description: 'Please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            updatePrimaryPaymentMethodError: {
                title: 'Unable to update primary Payment Method',
                description: 'Please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            paymentMethodError: {
                title: 'Unable to add Payment Method',
                description: 'Please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            getPaymentMethodError: {
                title: 'Unable to get Payment Method',
                description: 'Something went wrong. Please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
        },
    },
    public: {
        excursion: {
            excursionNotFound: {
                title: 'Tour not found',
                description:
                    "We're unable to find the data you're looking for.",
                buttons: {
                    close: 'Close',
                },
            },
        },
        cart: {
            incompleteLeadTraveler: {
                title: 'Missing Information',
                description:
                    'Enter lead traveler information to continue to checkout',
                buttons: {
                    backToCart: 'Close',
                },
            },
            invalidParticipants: {
                title: 'Missing Information',
                description:
                    'At least one booking contains no participants. Remove the booking or add a participant to continue to checkout',
                buttons: {
                    backToCart: 'Close',
                },
            },
            participantsExceedSeatsAvailable: {
                title: 'Invalid Information',
                description:
                    'At least one booking contains an invalid number of participants. Update the participant count to continue to checkout',
                buttons: {
                    backToCart: 'Close',
                },
            },
        },
        checkout: {
            incompleteForm: {
                title: 'Missing Information',
                description:
                    'Fill out all required fields to complete your booking',
                buttons: {
                    close: 'Close',
                },
            },
            // when users navigate to checkout with an empty cart
            // this error message will be displayed and the user will
            // be redirected to the search page
            cartIsEmpty: {
                title: 'Empty Cart',
                description: "You haven't added any tours to your cart",
                buttons: {
                    backToShopping: 'Back to Shopping',
                },
            },
            // when users navigate to checkout with an invalid cart
            // this error message will be displayed and the user will
            // be redirected to the cart page
            incompleteLeadTraveler: {
                title: 'Missing Information',
                description:
                    'Enter lead traveler information to continue to checkout',
                buttons: {
                    backToCart: 'Back to Cart',
                },
            },
            invalidParticipants: {
                title: 'Missing Information',
                description:
                    'At least one booking contains no participants. Remove the booking or add a participant to continue to checkout',
                buttons: {
                    backToCart: 'Back to Cart',
                },
            },

            saveBookingError: {
                title: 'Unable to submit booking',
                description: 'Please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            retrieveTicketCreateAccountFail: {
                title: 'Unable to create account',
                description: 'Your booking is saved',
                buttons: {
                    close: 'Close',
                },
            },
            retrieveTicketFail: {
                title: 'Unable to retrieve tickets',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
        },
        bookingConfirmation: {
            resendEmailError: {
                title: 'Unable to resend email',
                description: 'Please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            bookingNotFound: {
                title: 'Booking not found',
                description:
                    "We're unable to find the data you're looking for.",
                buttons: {
                    close: 'Close',
                },
            },
        },
        search: {
            getCruiseItineraries: {
                title: 'Failed to get cruise iTineraries',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
        },
    },
    cruiseCodeAdmin: {
        feature: {
            globalFeature: {
                title: 'Feature not added',
                description: "We're unable to add the feature",
                buttons: {
                    close: 'Close',
                },
            },
            globalPage: {
                title: 'Page not added',
                description: "We're unable to add the page",
                buttons: {
                    close: 'Close',
                },
            },
            globalPageFeature: {
                title: 'Page feature not added',
                description: "We're unable to add the page feature",
                buttons: {
                    close: 'Close',
                },
            },
            updateFeature: {
                title: 'Failed to update feature permissions',
                description: '',
                buttons: {
                    close: 'Close',
                },
            },
            updatePage: {
                title: 'Failed to update page permissions',
                description: '',
                buttons: {
                    close: 'Close',
                },
            },
            updatePageFeature: {
                title: 'Failed to update page feature permissions',
                description: '',
                buttons: {
                    close: 'Close',
                },
            },
            deleteFeature: {
                title: 'Failed to delete feature ',
                description: '',
                buttons: {
                    close: 'Close',
                },
            },
            deletePage: {
                title: 'Failed to delete page',
                description: '',
                buttons: {
                    close: 'Close',
                },
            },
            deletePageFeature: {
                title: 'Failed to delete page feature',
                description: '',
                buttons: {
                    close: 'Close',
                },
            },
            fetchFeatureFlags: {
                title: 'Failed to fetch feature flags',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
        },
        connect: {
            loadKeyRequests: {
                title: 'Failed to load key requests',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            acceptRequest: {
                title: 'Failed to accept requests',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
            denyRequest: {
                title: 'Failed to deny requests',
                description: 'Something went wrong, please try again later.',
                buttons: {
                    close: 'Close',
                },
            },
        },
    },
};

export const SuccessDialogMessages = {
    public: {
        checkout: {
            bookingConfirmed: {
                title: 'Booking is confirmed',
                description:
                    'Thank you for booking this adventure with us! CruiseCode and Alaska X are proud to be part of your travel plans. We hope you have an incredible trip, and we appreciate your business.',
                buttons: {
                    login: 'Login',
                    viewBooking: 'View Booking',
                },
            },
        },
    },
    b2c: {
        payments: {
            editPaymentMethodSuccess: {
                title: 'Payment Method Updated',
                description: '',
                buttons: {
                    close: 'Close',
                },
            },
            addNewPaymentMethodSuccess: {
                title: 'Payment Method Added',
                description: '',
                buttons: {
                    close: 'Close',
                },
            },
            updatePrimaryPaymentMethodSucces: {
                title: 'Primary Payment Method Updated',
                description: '',
                buttons: {
                    close: 'Close',
                },
            },
        },
        manageBooking: {
            modifyBooking: {
                title: 'Booking Updated',
                description: '',
                buttons: {
                    close: 'Close',
                },
            },
            cancelBooking: {
                title: 'Booking Cancelled',
                description: '',
                buttons: {
                    close: 'Close',
                },
            },
        },
    },
    agent: {
        manageBooking: {
            modifyBooking: {
                title: 'Booking Updated',
                description: '',
                buttons: {
                    close: 'Close',
                },
            },
            cancelBooking: {
                title: 'Booking Cancelled',
                description: '',
                buttons: {
                    close: 'Close',
                },
            },
            successEmailSend: {
                title: 'Email sent successfully!',
                description: '',
                buttons: {
                    close: 'Close',
                },
            },
        },
    },
};
