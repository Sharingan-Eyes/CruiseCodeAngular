import { environment } from 'src/environments/environment';

const baseUrl = environment.cruiseCodeApiBaseUrl;
const baseEmailUrl = environment.cruiseCodeEmailApiBaseUrl;
export const ApiRoutes = {
    tourInventory: `${baseUrl}TourInventory/`,
    b2c: `${baseUrl}B2C/`,
    cart: `${baseUrl}Cart/`,
    agent: `${baseUrl}Agent/`,
    guestDashboard: `${baseUrl}GuestDashboard/`,
    paymentProcessing: `${baseUrl}PaymentProcessAPI/`,
    email: `${baseEmailUrl}EmailAPI/`,
    aspNetUser: `${baseUrl}AspNetUser/`,
    employee: `${baseUrl}Employee/`,
    dtd: `${baseUrl}DTD/`,
    userPermission: `${baseUrl}UserPermission/`,
    cruiseCodeFeature: `${baseUrl}CruiseCodeFeature/`,
    connect: `${baseUrl}ConnectApiKey/`,
};
