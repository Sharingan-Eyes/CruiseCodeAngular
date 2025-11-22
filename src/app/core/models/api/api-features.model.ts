export interface Feature {
    id: string;
    isActive: boolean;
    name: string;
    pages: Page[];
}
export interface Page {
    id: string;
    isActive: boolean;
    name: string;
    parentFeatureId: string;
    pageFeatures: PageFeatures[];
}
export interface PageFeatures {
    id: string;
    isActive: boolean;
    name: string;
    parentPageId: string;
}
export interface FeatureInsert {
    id?: string;
    isActive: boolean;
    name: string;
}

export interface PageInsert {
    isActive: boolean;
    name: string;
    parentFeatureId: string;
}

export interface PageFeatureInsert {
    isActive: boolean;
    name: string;
    parentPageId: string;
}

// RoleLinking
export interface RoleLinkingFeature {
    id?: string;
    isActive: boolean;
    aspNetRoleId?: string;
    cruiseCodeGlobalFeatureId?: string;
    featureName?: string;
    linkingPages: RoleLinkingPage[];
    companyUniqueId?: string;
}

export interface RoleLinkingPage {
    id?: string;
    isActive: boolean;
    aspNetRoleId?: string;
    cruiseCodeGlobalPageId?: string;
    cruiseCodeGlobalParentFeatureId?: string;
    pageName?: string;
    linkingPageFeatures: RoleLinkingPageFeature[];
    companyUniqueId?: string;
}
export interface RoleLinkingPageFeature {
    id?: string;
    isActive: boolean;
    aspNetRoleId?: string;
    cruiseCodeGlobalPageFeatureId?: string;
    cruiseCodeGlobalParentPageId?: string;
    pageFeatureName?: string;
    companyUniqueId?: string;
}

export interface RoleLinkingFeatureInsert {
    id?: string;
    isActive: boolean;
    aspNetRoleId: string;
    cruiseCodeGlobalFeatureId: string;
    companyUniqueId: string;
}

export interface RoleLinkingPageInsert {
    id?: string;
    isActive: boolean;
    aspNetRoleId: string;
    cruiseCodeGlobalPageId: string;
    companyUniqueId: string;
}

export interface RoleLinkingPageFeatureInsert {
    id?: string;
    isActive: boolean;
    aspNetRoleId: string;
    cruiseCodeGlobalPageFeatureId: string;
    companyUniqueId: string;
}
