import { Agent } from './agent.model';
import { B2CUser } from './b2c.model';

export interface AspNetUserModel {
    Id: string;
    CompanyUniqueID: string | null;
    Email: string;
    EmailConfirmed: boolean;
    PasswordHash: string | null;
    SecurityStamp: string | null;
    PhoneNumber: string;
    PhoneNumberConfirmed: boolean;
    TwoFactorEnabled: boolean;
    LockoutEndDateUtc: Date | null;
    LockoutEnabled: boolean;
    AccessFailedCount: number;
    UserName: string;
    Password: string | null;
    IsActive: boolean | null;
    RoleId: number | null;
    FirstName: string;
    LastName: string;
    CreatedBy: number | null;
    CreatedDate: Date | null;
    ModifiedBy: number | null;
    ModifiedDate: Date | null;
    Address: string | null;
    IsEmailDeleted: boolean | null;
    Address2: string | null;
    City: string | null;
    StateId: number | null;
    CountryId: number | null;
    Zipcode: string | null;
    NickName: string | null;
    IsAllowuserInvoice: boolean | null;
    UserWebsite: string | null;
    ProfilePicture: string | null;
    ProfilePicturePath: string | null;
    ProfilePictureUploadedFileName: string | null;
    IsEmployee: boolean | null;
    IsCMSuser: boolean | null;
    NavigateToken: string | null;
}

export interface AspNetUserAlt {
    id: string;
    companyUniqueID: string | null;
    email: string;
    emailConfirmed: boolean;
    passwordHash: string | null;
    securityStamp: string | null;
    phoneNumber: string | null;
    phoneNumberConfirmed: boolean;
    twoFactorEnabled: boolean;
    lockoutEndDateUtc: string | null;
    lockoutEnabled: boolean;
    accessFailedCount: number;
    userName: string;
    password: string | null;
    isActive: boolean;
    roleId: string | null;
    firstName: string;
    lastName: string;
    createdBy: string | null;
    createdDate: string;
    modifiedBy: string | null;
    modifiedDate: string;
    address: string;
    isEmailDeleted: string | null;
    address2: string | null;
    city: string;
    stateId: number;
    countryId: number;
    zipcode: string;
    nickName: string | null;
    isAllowuserInvoice: string | null;
    userWebsite: string | null;
    profilePicture: string | null;
    profilePicturePath: string | null;
    profilePictureUploadedFileName: string | null;
    isEmployee: boolean;
    isCMSuser: boolean;
    navigateToken: string | null;
    b2CUserId: string;
    agent?: Agent;
}

export interface UpdateUser {
    firstName?: string;
    lastName?: string;
    email: string;
    phoneNumber?: string;
    address?: string;
    address2?: string;
    city?: string;
    stateId?: number;
    countryId?: number;
    zipcode?: string;
    stateName: string;
    countryName: string;
}

export function toUpdateAspNetUser({
    currentUser,
    updateUser,
}: {
    currentUser?: B2CUser;
    updateUser: UpdateUser;
}): B2CUser {
    const defaultUser = {
        id: '',
        companyUniqueID: null,
        email: '',
        emailConfirmed: false,
        secondaryEmail: '',
        passwordHash: null,
        securityStamp: null,
        phoneNumber: '',
        phoneNumberConfirmed: true,
        twoFactorEnabled: false,
        lockoutEnabled: false,
        lockoutEndDateUtc: null,
        accessFailedCount: 0,
        userName: '',
        password: '',
        isActive: true,
        roleId: null,
        firstName: '',
        lastName: '',
        createdBy: null,
        createdDate: '',
        modifiedBy: null,
        modifiedDate: 'null',
        address: 'null',
        isEmailDeleted: null,
        address2: null,
        city: 'null',
        stateId: 0,
        countryId: 0,
        stateName: '',
        countryName: '',
        zipcode: '',
        nickName: null,
        allowInvoice: null,
        isAllowuserInvoice: null,
        userWebsite: null,
        profilePicture: null,
        profilePicturePath: null,
        profilePictureUploadedFileName: null,
        isEmployee: false,
        isCMSuser: false,
        navigateToken: null,
        b2CUserId: '',
    };
    return {
        ...defaultUser,
        ...(currentUser || {}),
        ...updateUser,
        id: updateUser.email || null,
        userName: updateUser.email || null,
    };
}
