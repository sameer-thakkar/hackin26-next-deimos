import { useCallback, useMemo } from 'react';
import { useFormContext } from 'react-hook-form';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { getUserFieldValidationFunc } from 'Utils/bookingValidationUtils';
import { formatErrorMessage } from 'Utils/validationUtils';

import { FIELD_NAME } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { FIELD_TYPE_MAPPING } from '../constants';
import type { MultiUserSchema, UserField, UserFieldSchema } from '../types';

const DEFAULT_COUNTRY_DIAL_CODE = '+1';

// Cache for field validators to avoid recreating them
const validatorCache = new Map<string, (inputValue: any) => any>();

// Helper function to create a cache key for field validators
const createValidatorCacheKey = (
	field: UserField & { type: string },
): string => {
	return `${field.name}-${field.required}-${field.displayName}-${field.dataType}`;
};

// Type guards and validation helpers
const isPhoneField = (name: string): boolean => name === FIELD_NAME.PHONE;

const isEmailField = (name: string, displayName?: string): boolean => {
	if (name === FIELD_NAME.EMAIL) return true;
	if (!displayName) return false;
	return displayName.toLowerCase().includes('email');
};

const isNameField = (name: string, displayName?: string): boolean => {
	if (name === FIELD_NAME.NAME) return true;
	if (!displayName) return false;
	return displayName.toLowerCase().includes('name');
};

const isCustomField = (name: string): boolean => name === FIELD_NAME.CUSTOM;

const isAddressField = (name: string): boolean => name === FIELD_NAME.ADDRESS;

const isValidEmail = (email: string): boolean => {
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	return emailRegex.test(email);
};

const isValidName = (name: string): boolean => {
	const nameRegex = /^[a-zA-Z\s'-]+$/;
	const nameParts = name.split(' ').filter(part => part.trim().length > 0);
	return nameRegex.test(name) && nameParts.length > 1;
};

export const isFieldType = (
	fieldData: UserField,
	identifiers: readonly string[],
	fieldType?: string,
): boolean => {
	if (fieldType === identifiers[0].toLowerCase()) return true;

	return identifiers.some(
		identifier =>
			fieldData.name === identifier ||
			(fieldData.displayName
				?.toLowerCase()
				.includes(identifier.toLowerCase()) ??
				false),
	);
};

export const createFieldValidator = (
	fieldData: UserField & { type: string },
) => {
	const cacheKey = createValidatorCacheKey(fieldData);

	// Return cached validator if exists
	if (validatorCache.has(cacheKey)) {
		return validatorCache.get(cacheKey)!;
	}

	const validator = (inputValue: any) => {
		const { name, displayName } = fieldData;
		const validateFunction = getUserFieldValidationFunc({ name });

		// Don't show errors for empty/null values
		if (!inputValue || inputValue.toString().trim().length === 0) {
			return true;
		}

		// Phone field validation
		if (isPhoneField(name)) {
			const phoneData =
				typeof inputValue === 'object'
					? inputValue
					: { value: inputValue };
			const { value, countryDialCode, unFormattedValue } = phoneData;

			const isValid = validateFunction({
				value: unFormattedValue || value,
				countryDialCode: countryDialCode || DEFAULT_COUNTRY_DIAL_CODE,
				phoneNumber: value,
			});

			return isValid || strings.PMPCMN_PHONE_NO_ERROR;
		}

		// Email field validation
		if (isEmailField(name, displayName)) {
			return (
				isValidEmail(inputValue.toString()) || strings.CPUD_ERROR_EMAIL
			);
		}

		// Name field validation
		if (typeof inputValue === 'string' && isNameField(name, displayName)) {
			return (
				isValidName(inputValue) || strings.PMPCMN_ADD_PMPCMN_FULL_NAME
			);
		}
		// Other field validation
		if (
			!isPhoneField(name) &&
			!isCustomField(name) &&
			!isAddressField(name) &&
			validateFunction
		) {
			const isValid = validateFunction(inputValue);
			return isValid || formatErrorMessage(fieldData?.description);
		}

		return true;
	};

	// Cache the validator
	validatorCache.set(cacheKey, validator);
	return validator;
};

const createUserFieldsHash = (userFields: UserField[][]): string => {
	if (!userFields || userFields.length === 0) return '';

	return userFields
		.map(fieldGroup =>
			fieldGroup
				.map(
					field =>
						`${field.name}-${field.displayName}-${field.dataType}-${field.required}`,
				)
				.join('|'),
		)
		.join('||');
};

const schemaCache = new Map<string, MultiUserSchema>();

export const generateMultiUserSchema = (
	userFields: UserField[][],
): MultiUserSchema => {
	const cacheKey = createUserFieldsHash(userFields);

	// Return cached schema if exists
	if (schemaCache.has(cacheKey)) {
		return schemaCache.get(cacheKey)!;
	}

	const schema = userFields.reduce<MultiUserSchema>(
		(schemaAcc, fieldGroup, userIndex) => {
			const userSchema = fieldGroup.reduce<UserFieldSchema>(
				(acc, field) => {
					const fieldType =
						FIELD_TYPE_MAPPING[field.dataType] || 'string';

					const fieldKey =
						field?.name !== 'CUSTOM'
							? field.name
							: field.displayName
									?.toUpperCase()
									.replace(' ', '_');

					acc[fieldKey] = {
						...field,
						defaultValue: field.value || '',
						type: fieldType,
					};

					return acc;
				},
				{},
			);

			schemaAcc[userIndex] = userSchema;
			return schemaAcc;
		},
		{},
	);

	// Cache the result
	schemaCache.set(cacheKey, schema);
	return schema;
};

export const useCustomFieldsData = () => {
	const { booking, pricing } = useBookingState();

	// Create a stable hash for userFields to properly detect changes
	const userFieldsHash = useMemo(() => {
		return createUserFieldsHash(booking?.userFields || []);
	}, [booking?.userFields]);

	// Generate schema only when userFields structure actually changes
	const schema = useMemo(() => {
		if (!booking?.userFields) return {};
		return generateMultiUserSchema(booking.userFields);
	}, [userFieldsHash]);

	return useMemo(
		() => ({
			booking,
			pricing,
			schema,
		}),
		[booking, pricing, schema],
	);
};

export const useFormFieldUpdater = () => {
	const { setValue, trigger } = useFormContext<FormData>();

	const updateField = useCallback(
		async (
			fieldName: any,
			value: any,
			options?: { validate?: boolean },
		) => {
			// Preserve scroll position during form updates
			const scrollTop =
				window.pageYOffset || document.documentElement.scrollTop;
			const scrollLeft =
				window.pageXOffset || document.documentElement.scrollLeft;

			setValue(fieldName, value, {
				shouldValidate: true,
				shouldTouch: true,
				shouldDirty: true,
			});

			if (options?.validate !== false) {
				await trigger(fieldName);
			}

			// Restore scroll position after form update
			window.scrollTo(scrollLeft, scrollTop);
		},
		[setValue, trigger],
	);

	const updateMultipleFields = useCallback(
		async (updates: Array<{ fieldName: any; value: any }>) => {
			// Preserve scroll position during form updates
			const scrollTop =
				window.pageYOffset || document.documentElement.scrollTop;
			const scrollLeft =
				window.pageXOffset || document.documentElement.scrollLeft;

			const fieldNames: string[] = [];

			updates.forEach(({ fieldName, value }) => {
				setValue(fieldName, value, {
					shouldValidate: true,
					shouldTouch: true,
					shouldDirty: true,
				});
				fieldNames.push(fieldName);
			});

			await trigger(fieldNames as any);

			window.scrollTo(scrollLeft, scrollTop);
		},
		[setValue, trigger],
	);

	return useMemo(
		() => ({
			updateField,
			updateMultipleFields,
		}),
		[updateField, updateMultipleFields],
	);
};
