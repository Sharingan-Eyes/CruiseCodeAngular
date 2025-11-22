import { Validators } from '@angular/forms';

// regex pattern
// (?=.[A-Z]) is a positive lookahead to ensure the string contains at least one uppercase letter.
// (?=.[0-9]) is a positive lookahead to ensure the string contains at least one digit.
// (?=.*[!@#$%&]) is a positive lookahead to ensure the string contains at least one of the specified special characters (! or @).
// [A-Za-z0-9!@]{8,64} matches any combination of uppercase letters, lowercase letters, digits, and the specified special characters, with a length of at least 8 and at most 64 characters.
export const PasswordValidationRegex =
    '^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%&])[A-Za-z0-9!@]{8,64}$';

export const PasswordValidators = [
    Validators.minLength(8),
    Validators.maxLength(64),
    Validators.pattern(PasswordValidationRegex),
];
