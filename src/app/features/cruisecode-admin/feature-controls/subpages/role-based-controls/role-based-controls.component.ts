import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule, KeyValue } from '@angular/common';
import {
    FeatureFlagState,
    Feature,
    Page,
    PageFeatures,
    UIState,
    ApiPermissionsService,
    UserState,
    formatFeatureControls,
} from '@app/core';
import { FormsModule } from '@angular/forms';
import { DividerModule } from 'primeng/divider';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { FeatureControlsService } from '../../feature-controls.service';
import { ActivatedRoute, RouterModule } from '@angular/router';
import {
    Observable,
    Subject,
    combineLatest,
    filter,
    map,
    takeUntil,
} from 'rxjs';
import { FeatureDisplayNamePipe } from '../../feature-displayname.pipe';
import { RoleBasedState } from './role-based-controls.state';

@Component({
    standalone: true,
    selector: 'app-role-based-controls-controls',
    templateUrl: './role-based-controls.component.html',
    styleUrls: ['./role-based-controls.component.scss'],
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        DividerModule,
        ButtonModule,
        TooltipModule,
        FeatureDisplayNamePipe,
    ],
    providers: [RoleBasedState],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoleBasedControlsComponent {
    featureFlagState = inject(FeatureFlagState);
    featureControlsService = inject(FeatureControlsService);
    apiPermissionsService = inject(ApiPermissionsService);
    activatedRoute = inject(ActivatedRoute);
    roleBasedState = inject(RoleBasedState);
    uiState = inject(UIState);
    userState = inject(UserState);

    roles$ = this.featureControlsService.roles$;
    roleBasedPermissions$ = this.roleBasedState.rolePermissions$;
    features$ = combineLatest([
        this.featureControlsService.features$.pipe(
            filter((globalFeatures) => !!globalFeatures)
        ),
        this.roleBasedPermissions$.pipe(
            filter((roleBasedFeatures) => !!roleBasedFeatures?.permissions)
        ),
    ]).pipe(
        map(([globalFeatures, roleBasedFeatures]) => {
            if (globalFeatures && roleBasedFeatures?.permissions) {
                return formatFeatureControls(
                    globalFeatures,
                    roleBasedFeatures.permissions
                );
            } else {
                return {};
            }
        })
    );
    roleId$ = this.activatedRoute.paramMap.pipe(
        map((paramMap) => paramMap.get('roleId'))
    );
    roleId: string | null | undefined = undefined;

    roleName$: Observable<any> = combineLatest([
        this.roleId$,
        this.roles$,
    ]).pipe(
        map(([roleId, roles]) => {
            return roles?.find((role) => role.id === roleId)?.name;
        })
    );

    private isDestroyed$ = new Subject<void>();

    ngOnInit(): void {
        this.roleId$.pipe(takeUntil(this.isDestroyed$)).subscribe((_roleId) => {
            if (_roleId) {
                this.roleBasedState.fetchRolePermission(_roleId);
            }
            this.roleId = _roleId;
        });
    }

    ngOnDestroy(): void {
        this.isDestroyed$.next();
        this.isDestroyed$.complete();
    }

    toggleCategory(categoryId: string, isActive: boolean): void {
        this.userState.getCompanyUniqueId().then((companyUniqueId) => {
            if (!this.roleId || !companyUniqueId) {
                return;
            }
            this.roleBasedState.addOrUpdateFeature({
                id: '', // this is not in use, we're using the cruiseCodeGlobalFeatureId instead
                aspNetRoleId: this.roleId,
                companyUniqueId: companyUniqueId,
                cruiseCodeGlobalFeatureId: categoryId,
                isActive,
            });
        });
    }

    togglePage(pageId: string, isActive: boolean): void {
        this.userState.getCompanyUniqueId().then((companyUniqueId) => {
            if (!this.roleId || !companyUniqueId) {
                return;
            }
            this.roleBasedState.addOrUpdatePageForFeature({
                id: '', // this is not in use, we're using the cruiseCodeGlobalPageId instead
                aspNetRoleId: this.roleId,
                companyUniqueId: companyUniqueId,
                cruiseCodeGlobalPageId: pageId,
                isActive,
            });
        });
    }

    toggleFeature(pageFeatureId: string, isActive: boolean): void {
        this.userState.getCompanyUniqueId().then((companyUniqueId) => {
            if (!this.roleId || !companyUniqueId) {
                return;
            }
            this.roleBasedState.addOrUpdateFeatureForPage({
                id: '', // this is not in use, we're using the cruiseCodeGlobalPageFeatureId instead
                aspNetRoleId: this.roleId,
                companyUniqueId: companyUniqueId,
                cruiseCodeGlobalPageFeatureId: pageFeatureId,
                isActive,
            });
        });
    }

    featureFlagsTrackBy(
        _index: number,
        item: any | KeyValue<string, { id: string }>
    ): string {
        return `${item.value.id}+${_index}`;
    }
}
