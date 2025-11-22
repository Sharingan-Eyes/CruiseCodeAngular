import { Feature } from './api-features.model';

export interface Role {
    id: string;
    name: string; // "Developer",
    isActive: boolean;
    isGlobal: boolean;
    isEditatable: boolean | null;
    roleIndex: number;
    companyUniqueId: string;
}

export interface RoleBasedFeature {
    id: null;
    isActive: boolean;
    aspNetRoleId: null;
    cruiseCodeGlobalFeatureId: string;
    featureName: string;
    linkingPages: RoleBasedPage[];
}

export interface RoleBasedPage {
    id: null;
    isActive: boolean;
    aspNetRoleId: null;
    cruiseCodeGlobalPageId: string;
    cruiseCodeGlobalParentFeatureId: string;
    pageName: string;
    linkingPageFeatures: RoleBasedPageFeature[];
}

export interface RoleBasedPageFeature {
    id: null;
    isActive: boolean;
    aspNetRoleId: null;
    cruiseCodeGlobalPageFeatureId: string;
    cruiseCodeGlobalParentPageId: string;
    pageFeatureName: string;
    companyUniqueId: null;
}

export function toFeature(roleBasedFeature: RoleBasedFeature[]): Feature[] {
    return roleBasedFeature.map((feature) => {
        return {
            id: feature.id ?? '',
            isActive: feature.isActive,
            name: feature.featureName,
            pages: feature.linkingPages
                ? feature.linkingPages.map((page) => {
                      return {
                          id: page.id ?? '',
                          isActive: page.isActive,
                          name: page.pageName,
                          parentFeatureId: page.cruiseCodeGlobalParentFeatureId,
                          pageFeatures: page.linkingPageFeatures
                              ? page.linkingPageFeatures.map((pageFeature) => {
                                    return {
                                        id: pageFeature.id ?? '',
                                        isActive: pageFeature.isActive,
                                        name: pageFeature.pageFeatureName,
                                        parentPageId:
                                            pageFeature.cruiseCodeGlobalParentPageId,
                                    };
                                })
                              : [],
                      };
                  })
                : [],
        };
    });
}

export type FormattedFeatureControls = Record<
    string,
    {
        isActive: boolean;
        id: string;
        disabledGlobally: boolean;
        pages: FormattedFeatureControlsPage;
    }
>;
export type FormattedFeatureControlsPage = Record<
    string,
    {
        isActive: boolean;
        id: string;
        disabledGlobally: boolean;
        pageFeatures: FormattedFeatureControlsPageFeatures;
    }
>;

export type FormattedFeatureControlsPageFeatures = Record<
    string,
    {
        isActive: boolean;
        disabledGlobally: boolean;
        id: string;
    }
>;
export function formatFeatureControls(
    features: Feature[],
    roleBasedFeatures: Feature[]
): FormattedFeatureControls {
    const globalFeatureFlag = features.reduce<FormattedFeatureControls>(
        (acc, curr) => {
            acc[curr.name] = {
                isActive: curr.isActive,
                id: curr.id,
                disabledGlobally: !curr.isActive,
                pages: curr.pages.reduce<FormattedFeatureControlsPage>(
                    (pageAcc, pageCurr) => {
                        pageAcc[pageCurr.name] = {
                            isActive: pageCurr.isActive,
                            id: pageCurr.id,
                            disabledGlobally: !pageCurr.isActive,
                            pageFeatures:
                                pageCurr.pageFeatures.reduce<FormattedFeatureControlsPageFeatures>(
                                    (pageFeatureAcc, pageFeatureCurr) => {
                                        pageFeatureAcc[pageFeatureCurr.name] = {
                                            isActive: pageFeatureCurr.isActive,
                                            id: pageFeatureCurr.id,
                                            disabledGlobally:
                                                !pageFeatureCurr.isActive,
                                        };
                                        return pageFeatureAcc;
                                    },
                                    {}
                                ),
                        };
                        return pageAcc;
                    },
                    {}
                ),
            };
            return acc;
        },
        {}
    );

    roleBasedFeatures.forEach((feature) => {
        if (feature.name in globalFeatureFlag) {
            // both has to be true for the feature to be active
            globalFeatureFlag[feature.name].isActive =
                globalFeatureFlag[feature.name].isActive && feature.isActive;
            feature.pages.forEach((page) => {
                globalFeatureFlag[feature.name].pages[page.name].isActive =
                    globalFeatureFlag[feature.name].pages[page.name].isActive &&
                    page.isActive;
                page.pageFeatures.forEach((pageFeature) => {
                    globalFeatureFlag[feature.name].pages[
                        page.name
                    ].pageFeatures[pageFeature.name].isActive =
                        globalFeatureFlag[feature.name].pages[page.name]
                            .pageFeatures[pageFeature.name].isActive &&
                        pageFeature.isActive;
                });
            });
        }
    });
    return globalFeatureFlag;
}
