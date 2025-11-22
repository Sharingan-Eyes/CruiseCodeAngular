// TODO: Api related request and responses for user feature goes here

// let's start indentifying these by adding the `ApiUser` prefix and the `Response` or `Request` suffix
// this will allow us to convert between models in our app vs the API like what we do in `agentUserToAgent`
// in the `agent.model.ts`
export interface ApiUserGetPaymentMethodsResponse {
    paymentMethod: string;
}
