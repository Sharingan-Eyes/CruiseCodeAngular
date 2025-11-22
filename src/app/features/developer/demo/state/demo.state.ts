import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, filter, lastValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable()
export class DemoState {
    http = inject(HttpClient);
    apiKey$ = new BehaviorSubject<string>('');
    supplier$ = new BehaviorSubject<any>(undefined);

    private initialized = false;
    init(): void {
        if (this.initialized) {
            return;
        }
        this.initialized = true;
        this.apiKey$.pipe(filter((apiKey) => !!apiKey)).subscribe(() => {
            this.getSuppliers()
                .then((suppliers) => {
                    this.supplier$.next(suppliers?.[0]);
                })
                .catch(() => {
                    // error loading supplier
                });
        });
    }

    setApiKey(apiKey: string): Promise<void> {
        // TODO: persist this to local storage
        this.apiKey$.next(apiKey);
        return this.validateApiKey();
    }

    validateApiKey(): Promise<any> {
        return this.httpGet('APIKey/CheckAPIKey');
    }

    getSuppliers(): Promise<any> {
        return this.httpGet('ConnectSupplier/GetAuthorizedSuppliers');
    }

    getProducts(supplierId: string): Promise<any> {
        return this.httpGet('ConnectProduct/GetProducts', { supplierId });
    }

    getProduct(productId: string): Promise<any> {
        return this.httpGet('ConnectProduct/GetProduct', { productId });
    }

    getProductAvailability(config: {
        supplierId: string;
        productId: string;
        startDate: string;
        endDate: string;
    }): Promise<any> {
        return this.httpGet('ConnectBooking/GetAvailabilities', config);
    }

    createBooking(): Promise<any> {
        return this.httpPost('ConnectBooking/CreateBooking', {});
    }

    private httpGet(
        url: string,
        request: Record<string, any> = {}
    ): Promise<any> {
        return lastValueFrom(
            this.http.get(`${environment.cruiseCodeConnectApiBaseUrl}${url}`, {
                headers: {
                    'Connect-ApiKey': this.apiKey$.getValue(),
                },
                params: request,
            })
        );
    }

    private httpPost(
        url: string,
        request: Record<string, any> = {}
    ): Promise<any> {
        // TODO: we want to ideally set it up this way, but the API doesn't support it yet
        // lastValueFrom(
        //     this.http.post(url, request, {
        //         headers: {
        //             'Connect-ApiKey': apiKey,
        //         },
        //         observe: 'response',
        //     })
        // )
        return lastValueFrom(
            this.http.post(url, undefined, {
                headers: {
                    'Connect-ApiKey': this.apiKey$.getValue(),
                },
                observe: 'response',
                params: request,
            })
        );
    }
}
