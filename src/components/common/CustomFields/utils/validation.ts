import { strings } from 'Constants/strings';

import { createFieldValidator } from '../hooks';
import type { MultiUserSchema, UserField } from '../types';

// Name validation utilities
export const isNameField = (
	fieldData: UserField & { defaultValue: string; type: string },
): boolean => {
	return (
		fieldData.name === 'name' ||
		fieldData.name?.toLowerCase().includes('name')
	);
};

export const createDuplicateNameValidator = (
	paxIndex: number,
	fieldKey: string,
	schema: MultiUserSchema,
) => {
	return (value: any, formValues: any) => {
		if (!value || value.trim().length === 0 || !formValues?.userFields) {
			return true;
		}

		const isDuplicate = checkNameFieldDuplicate(
			value,
			paxIndex,
			fieldKey,
			formValues.userFields,
			schema,
		);

		return !isDuplicate || strings.USER_FIELDS_UNQIUE_NAME;
	};
};

export const createValidationRules = (
	fieldData: UserField & { defaultValue: string; type: string },
	paxIndex: number,
	fieldKey: string,
	schema: MultiUserSchema,
	booking: any,
) => {
	const validationRules: any = {
		checkRequired: (value: any) => {
			// Only show required error when booking has validation error
			if (
				fieldData.required &&
				booking?.customFieldValidationError &&
				(!value || value.toString().trim().length === 0)
			) {
				// Use field-specific error message if available
				const fieldWithError = fieldData as typeof fieldData & {
					errorMessage?: string;
				};
				if (fieldWithError.errorMessage) {
					return fieldWithError.errorMessage;
				}

				// Use field-type specific error messages
				if (
					fieldData.name === 'phone' ||
					fieldData.name?.toLowerCase().includes('phone')
				) {
					return strings.PMPCMN_PHONE_NO_ERROR;
				}
				if (
					fieldData.name === 'email' ||
					fieldData.name?.toLowerCase().includes('email')
				) {
					return strings.CPUD_ERROR_EMAIL;
				}
				if (isNameField(fieldData)) {
					return strings.PMPCMN_ADD_PMPCMN_FULL_NAME;
				}

				// Default fallback
				return strings.ERROR_IS_REQUIRED;
			}
			return true;
		},
		checkField: createFieldValidator(fieldData),
	};

	// Add duplicate name validation only for name fields
	if (isNameField(fieldData)) {
		validationRules.checkDuplicateName = createDuplicateNameValidator(
			paxIndex,
			fieldKey,
			schema,
		);
	}

	return { validate: validationRules };
};

// Helper function to check for duplicate names across passengers
export const checkForDuplicateNames = (
	userFields: Record<string, Record<string, any>>,
	schema: MultiUserSchema,
): boolean => {
	const nameValues: { paxIndex: string; fieldKey: string; value: string }[] =
		[];

	// Collect all name field values
	Object.entries(schema).forEach(([paxIndex, userSchema]) => {
		const userValues = userFields?.[paxIndex];
		if (!userValues) return;

		Object.entries(userSchema).forEach(([fieldKey, fieldData]) => {
			const typedFieldData = fieldData as UserField & {
				defaultValue: string;
				type: string;
			};

			if (isNameField(typedFieldData)) {
				const fieldValue = userValues[fieldKey];
				if (fieldValue && fieldValue.toString().trim().length > 0) {
					nameValues.push({
						paxIndex,
						fieldKey,
						value: fieldValue.toString().trim().toLowerCase(),
					});
				}
			}
		});
	});

	// Check for duplicates
	const valueMap = new Map<
		string,
		{ paxIndex: string; fieldKey: string }[]
	>();

	nameValues.forEach(({ paxIndex, fieldKey, value }) => {
		if (!valueMap.has(value)) {
			valueMap.set(value, []);
		}
		valueMap.get(value)!.push({ paxIndex, fieldKey });
	});

	// Return true if any value appears more than once across different passengers
	for (const [_value, occurrences] of Array.from(valueMap.entries())) {
		if (occurrences.length > 1) {
			// Check if the duplicates are across different passengers
			const uniquePaxIndices = new Set(
				occurrences.map(
					(occ: { paxIndex: string; fieldKey: string }) =>
						occ.paxIndex,
				),
			);
			if (uniquePaxIndices.size > 1) {
				return true; // Found duplicates across different passengers
			}
		}
	}

	return false;
};

// Helper function to check if a specific name field has duplicates
// Only returns true (shows error) for the "latter" field (higher passenger index)
export const checkNameFieldDuplicate = (
	currentValue: string,
	currentPaxIndex: number,
	_currentFieldKey: string,
	userFields: Record<string, Record<string, any>>,
	schema: MultiUserSchema,
): boolean => {
	if (!currentValue || currentValue.trim().length === 0) {
		return false;
	}

	const trimmedCurrentValue = currentValue.trim().toLowerCase();
	let foundDuplicateAtLowerIndex = false;

	// Check all other passengers' name fields
	for (const [paxIndex, userSchema] of Object.entries(schema)) {
		const paxIndexNum = Number(paxIndex);

		// Skip the current passenger
		if (paxIndexNum === currentPaxIndex) {
			continue;
		}

		const userValues = userFields?.[paxIndexNum];
		if (!userValues) continue;

		for (const [fieldKey, fieldData] of Object.entries(userSchema)) {
			const typedFieldData = fieldData as UserField & {
				defaultValue: string;
				type: string;
			};

			if (isNameField(typedFieldData)) {
				const fieldValue = userValues[fieldKey];
				if (fieldValue && fieldValue.toString().trim().length > 0) {
					const trimmedValue = fieldValue
						.toString()
						.trim()
						.toLowerCase();
					if (trimmedValue === trimmedCurrentValue) {
						// Found duplicate - check if it's at a lower passenger index
						if (paxIndexNum < currentPaxIndex) {
							foundDuplicateAtLowerIndex = true;
						}
					}
				}
			}
		}
	}

	// Only show error if duplicate exists at a lower passenger index
	// (meaning current field is the "latter" one)
	return foundDuplicateAtLowerIndex;
};

// Simplified validation function
export const validateUserFields = (
	userFields: Record<string, Record<string, any>>,
	schema: MultiUserSchema,
	formErrors: any,
	isMobile: boolean = false,
): { isValid: boolean; processedValues: any[] } => {
	let isValid = true;
	const processedValues: any[] = [];

	// Process each user's fields
	Object.entries(schema).forEach(([paxIndex, userSchema]) => {
		const paxIndexNum = Number(paxIndex);
		const userValues = userFields?.[paxIndexNum];
		const processedUserFields: any[] = [];

		if (!userValues) {
			isValid = false;
			return;
		}

		// Process each field in the schema
		Object.entries(userSchema).forEach(([fieldKey, fieldData]) => {
			const typedFieldData = fieldData as UserField & {
				defaultValue: string;
				type: string;
			};

			const fieldValue = userValues[fieldKey];
			const isEmailField = typedFieldData.name
				?.toLowerCase()
				.includes('email');
			const isPhoneField = typedFieldData.name
				?.toLowerCase()
				.includes('phone');

			// Create processed field object
			const processedField = {
				...typedFieldData,
				value: fieldValue || '',
				edited: true,
			};

			// Ensure phone numbers have proper formatting with country code
			if (isPhoneField && fieldValue) {
				const phoneValue = fieldValue.toString().trim();
				// Ensure the phone number starts with + if it's not empty
				if (phoneValue && !phoneValue.startsWith('+')) {
					processedField.value = `+${phoneValue.replace(/\D+/g, '')}`;
				} else if (phoneValue) {
					processedField.value = phoneValue;
				}
			}

			// Validate required fields
			if (typedFieldData.required) {
				if (!fieldValue || fieldValue.toString().trim().length === 0) {
					isValid = false;
				}
			}

			// Validate email fields
			if (isEmailField && typedFieldData.required) {
				const confirmEmailValue = userValues.confirmEmail;

				// For mobile, skip confirm email validation and directly use the email value
				if (isMobile) {
					// Just validate email format
					if (fieldValue) {
						const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
						if (!emailRegex.test(fieldValue)) {
							isValid = false;
						}
					}
				} else {
					// Check if confirm email is required and provided
					if (confirmEmailValue !== undefined) {
						if (
							!confirmEmailValue ||
							confirmEmailValue.toString().trim().length === 0
						) {
							isValid = false;
						} else if (fieldValue !== confirmEmailValue) {
							isValid = false;
						} else {
							// Validate email format
							const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
							if (
								!emailRegex.test(fieldValue) ||
								!emailRegex.test(confirmEmailValue)
							) {
								isValid = false;
							}
						}
					}
				}
			}

			if (isEmailField) {
				if (isMobile) {
					// For mobile, directly use the email value without confirm email check
					processedUserFields.push(processedField);
				} else {
					const confirmEmailValue = userValues.confirmEmail;
					if (
						fieldValue &&
						confirmEmailValue &&
						fieldValue.toLowerCase() ===
							confirmEmailValue.toLowerCase()
					) {
						// Include the email field with its value when emails match
						processedUserFields.push(processedField);
					} else {
						// Include the email field but with empty value when emails don't match
						processedUserFields.push({
							...processedField,
							value: '',
						});
					}
				}
			} else {
				processedUserFields.push(processedField);
			}
		});

		processedValues.push(processedUserFields);
	});

	// Check for duplicate names across passengers
	if (isValid && checkForDuplicateNames(userFields, schema)) {
		isValid = false;
	}

	// Check form validation errors
	if (isValid && formErrors?.userFields) {
		const userFieldsErrors = formErrors.userFields as any;
		for (const paxIndex of Object.keys(userFieldsErrors)) {
			const userErrors = userFieldsErrors[paxIndex];
			if (userErrors && Object.keys(userErrors).length > 0) {
				for (const [_fieldKey, error] of Object.entries(
					userErrors as Record<string, any>,
				)) {
					if (
						error &&
						typeof error === 'string' &&
						error.trim().length > 0
					) {
						isValid = false;
						break;
					}
				}
				if (!isValid) break;
			}
		}
	}

	return { isValid, processedValues };
};
