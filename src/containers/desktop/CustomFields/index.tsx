import {
	Fragment,
	memo,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { useFormContext, useFormState, useWatch } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { Box, Input, Text } from '@headout/eevee';
import { Form, FormField } from '@headout/eevee/form';

import { useTrackErrorEvent } from 'Containers/common/fields/useTrackErrorEvent';

import Conditional from 'Components/common/conditional';
import CustomPickupLocationField from 'Components/common/pickupFieldCheckout/customPickupField';
import RenderOneOf from 'Components/common/renderOneOf';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { trackCheckoutFieldAdded } from 'Utils/analytics';
import { getUserFieldQAMarkers } from 'Utils/bookingFlowUtils';
import {
	getGuestList,
	getPriceProfile,
	getUserFieldSubText,
} from 'Utils/bookingUtils';
import { getUser } from 'Utils/stateUtils';

import { setTourUserDetails, setUserDetails } from 'Actions/booking';

import { TRIGGERED_BY } from 'Constants/analytics';
import { FIELD_DATA_TYPE } from 'Constants/constants';
import { QA_MARKERS } from 'Constants/qaMarkers';
import { strings } from 'Constants/strings';

import { FieldRenderer } from './components/fieldRenderer';
import { FormSectionHeading } from './components/heading';
import { FIELD_IDENTIFIERS, USER_FIELD_TYPES } from './constants';
import {
	createFieldValidator,
	isFieldType,
	useCustomFieldsData,
} from './hooks';
import { styles } from './styles';
import type { MultiUserSchema, UserField } from './types';

// Name validation utilities
const isNameField = (
	fieldData: UserField & { defaultValue: string; type: string },
): boolean => {
	return (
		fieldData.name === 'name' ||
		fieldData.name?.toLowerCase().includes('name')
	);
};

const createDuplicateNameValidator = (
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

const createValidationRules = (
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

// Form data interface
interface FormData {
	userFields: Record<string, Record<string, any>>;
	[key: string]: any;
}

// Session storage utilities
const createStorageKey = (bookingId: string) => `custom_fields_${bookingId}`;

const isBrowser = () => typeof window !== 'undefined';

const saveToSessionStorage = (bookingId: string, data: any) => {
	if (!isBrowser()) return;

	try {
		const key = createStorageKey(bookingId);
		sessionStorage.setItem(key, JSON.stringify(data));
	} catch (error) {
		// Silently handle session storage errors
	}
};

const loadFromSessionStorage = (bookingId: string) => {
	if (!isBrowser()) return null;

	try {
		const key = createStorageKey(bookingId);
		const stored = sessionStorage.getItem(key);
		return stored ? JSON.parse(stored) : null;
	} catch (error) {
		return null;
	}
};

const clearSessionStorage = (bookingId: string) => {
	if (!isBrowser()) return;

	try {
		const key = createStorageKey(bookingId);
		sessionStorage.removeItem(key);
	} catch (error) {
		// Silently handle session storage errors
	}
};

// Helper function to check for duplicate names across passengers
const checkForDuplicateNames = (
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
const checkNameFieldDuplicate = (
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
const validateUserFields = (
	userFields: Record<string, Record<string, any>>,
	schema: MultiUserSchema,
	formErrors: any,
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

			if (isEmailField) {
				const confirmEmailValue = userValues.confirmEmail;
				if (
					fieldValue &&
					confirmEmailValue &&
					fieldValue.toLowerCase() === confirmEmailValue.toLowerCase()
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

const FormValidationWrapper = memo<{
	schema: MultiUserSchema;
	children: React.ReactNode;
}>(({ schema, children }) => {
	const values = useWatch();
	const { errors } = useFormState();
	const saveTimeoutRef = useRef<NodeJS.Timeout>();
	const lastProcessedValuesRef = useRef<string>('');
	const lastNameValuesRef = useRef<string>('');
	const hasAutoFilledRef = useRef<{ name: boolean; email: boolean }>({
		name: false,
		email: false,
	});

	const { booking } = useBookingState();
	const user = useSelector((state: any) => getUser(state));
	const { setValue, trigger } = useFormContext();
	const dispatch = useDispatch();
	const router = useRouter();
	const { id } = router.query;
	const bookingId = id as string;

	// Memoize schema to prevent unnecessary re-renders
	const memoizedSchema = useMemo(() => schema, [schema]);

	// Memoized callback for updating user details
	const updateUserDetails = useCallback(
		(processedValues: any[]) => {
			// Smart merge: preserve existing passenger fields that aren't being updated
			const existingUserFields = booking?.userFields || [];
			const newUserDetails = processedValues || [];

			// If we have more existing passengers than new details, preserve the extra ones
			let mergedUserFields = [...newUserDetails];

			if (existingUserFields.length > newUserDetails.length) {
				// Preserve passenger fields beyond what's being updated
				const preservedFields = existingUserFields.slice(
					newUserDetails.length,
				);
				mergedUserFields = mergedUserFields.concat(preservedFields);
			}

			dispatch(setUserDetails(id as string, mergedUserFields));
		},
		[dispatch, id, booking?.userFields],
	);

	// Restore form data from session storage on mount
	useEffect(() => {
		if (!bookingId) return;

		const storedData = loadFromSessionStorage(bookingId);
		if (storedData && storedData.userFields) {
			Object.entries(storedData.userFields).forEach(
				([paxIndex, userData]) => {
					Object.entries(userData as Record<string, any>).forEach(
						([fieldKey, value]) => {
							if (
								value !== undefined &&
								value !== null &&
								value !== ''
							) {
								setValue(
									`userFields.${paxIndex}.${fieldKey}`,
									value,
									{
										shouldValidate: false,
										shouldTouch: false,
										shouldDirty: false,
									},
								);
							}
						},
					);
				},
			);
		}
	}, [bookingId, setValue]);

	// Save on component unmount
	useEffect(() => {
		return () => {
			if (saveTimeoutRef.current) {
				clearTimeout(saveTimeoutRef.current);
			}
			if (bookingId && values) {
				saveToSessionStorage(bookingId, values);
			}
		};
	}, [bookingId, values]);

	// Save to session storage with debouncing
	useEffect(() => {
		if (!bookingId || !values) return;

		if (saveTimeoutRef.current) {
			clearTimeout(saveTimeoutRef.current);
		}

		saveTimeoutRef.current = setTimeout(() => {
			saveToSessionStorage(bookingId, { userFields: values });
		}, 300);
	}, [bookingId, values]);

	// Trigger validation when booking has validation error
	useEffect(() => {
		if (booking?.customFieldValidationError) {
			trigger('userFields');
		}
	}, [booking?.customFieldValidationError, trigger]);

	// Autofill name data
	useEffect(() => {
		if (user?.name && memoizedSchema[0] && !hasAutoFilledRef.current.name) {
			const currentValues = values || {};
			const primaryUserValues = currentValues?.userFields?.[0];

			// Find name field
			const nameFieldEntry = Object.entries(memoizedSchema[0]).find(
				([_fieldKey, fieldData]) => {
					const typedFieldData = fieldData as UserField & {
						defaultValue: string;
						type: string;
					};
					return isNameField(typedFieldData);
				},
			);

			// Autofill name
			if (nameFieldEntry) {
				const [nameFieldKey, nameFieldData] = nameFieldEntry;
				const typedNameField = nameFieldData as UserField & {
					defaultValue: string;
					type: string;
				};
				const currentNameValue = primaryUserValues?.[nameFieldKey];

				if (
					user.name &&
					(!currentNameValue || currentNameValue === '') &&
					!typedNameField.edited
				) {
					setValue(`userFields.0.${nameFieldKey}`, user.name, {
						shouldValidate: false,
						shouldTouch: false,
						shouldDirty: true,
					});
					trackCheckoutFieldAdded({
						fieldName: typedNameField.displayName,
						fieldValue: user.name,
						triggeredBy: TRIGGERED_BY.AUTOMATIC,
					});
					hasAutoFilledRef.current.name = true;
				}
			}
		}
	}, [user?.name, memoizedSchema, setValue, values]);

	// Autofill email data
	useEffect(() => {
		if (
			user?.email &&
			memoizedSchema[0] &&
			!hasAutoFilledRef.current.email
		) {
			const currentValues = values || {};
			const primaryUserValues = currentValues?.userFields?.[0];

			// Find email field
			const emailFieldEntry = Object.entries(memoizedSchema[0]).find(
				([_fieldKey, fieldData]) => {
					const typedFieldData = fieldData as UserField & {
						defaultValue: string;
						type: string;
					};
					return (
						typedFieldData.name === 'email' ||
						typedFieldData.name?.toLowerCase().includes('email')
					);
				},
			);

			// Autofill email
			if (emailFieldEntry) {
				const [emailFieldKey, emailFieldData] = emailFieldEntry;
				const typedEmailField = emailFieldData as UserField & {
					defaultValue: string;
					type: string;
				};
				const currentEmailValue = primaryUserValues?.[emailFieldKey];

				if (
					user.email &&
					(!currentEmailValue || currentEmailValue === '') &&
					!typedEmailField.edited
				) {
					setValue(`userFields.0.${emailFieldKey}`, user.email, {
						shouldValidate: true,
						shouldTouch: true,
						shouldDirty: true,
					});
					trackCheckoutFieldAdded({
						fieldName: typedEmailField.displayName,
						fieldValue: user.email,
						triggeredBy: TRIGGERED_BY.AUTOMATIC,
					});
				}

				// Autofill confirm email (hardcoded field name)
				const currentConfirmEmailValue =
					primaryUserValues?.confirmEmail;
				if (
					user.email &&
					(!currentConfirmEmailValue ||
						currentConfirmEmailValue === '')
				) {
					setValue(`userFields.0.confirmEmail`, user.email, {
						shouldValidate: true,
						shouldTouch: true,
						shouldDirty: true,
					});
					trackCheckoutFieldAdded({
						fieldName: strings.PMPCMN_CONFIRM_EMAIL,
						fieldValue: user.email,
						triggeredBy: TRIGGERED_BY.AUTOMATIC,
					});
				}

				hasAutoFilledRef.current.email = true;
			}
		}
	}, [user?.email, memoizedSchema, setValue, values]);

	useEffect(() => {
		if (!values?.userFields || !memoizedSchema) return;
		const { processedValues } = validateUserFields(
			values.userFields,
			memoizedSchema,
			errors,
		);

		const valuesHash = JSON.stringify(processedValues);

		if (valuesHash !== lastProcessedValuesRef.current) {
			lastProcessedValuesRef.current = valuesHash;
			updateUserDetails(processedValues);
		}
	}, [values, errors, memoizedSchema, updateUserDetails, dispatch, id]);

	// Watch for name field changes and trigger validation on all name fields
	// Only when form submission has been attempted
	useEffect(() => {
		if (
			!values?.userFields ||
			!memoizedSchema ||
			!booking?.customFieldValidationError
		)
			return;

		// Collect current name field values
		const currentNameValues: Array<{
			paxIndex: string;
			fieldKey: string;
			value: string;
		}> = [];

		Object.entries(memoizedSchema).forEach(([paxIndex, userSchema]) => {
			const userValues = values.userFields?.[paxIndex];
			if (!userValues) return;

			Object.entries(userSchema).forEach(([fieldKey, fieldData]) => {
				const typedFieldData = fieldData as UserField & {
					defaultValue: string;
					type: string;
				};

				if (isNameField(typedFieldData)) {
					const fieldValue = userValues[fieldKey];
					currentNameValues.push({
						paxIndex,
						fieldKey,
						value: fieldValue || '',
					});
				}
			});
		});

		// Create a hash of current name values
		const currentNameValuesHash = JSON.stringify(currentNameValues);

		// If name values changed, trigger validation on all name fields
		if (
			currentNameValuesHash !== lastNameValuesRef.current &&
			lastNameValuesRef.current !== '' // Skip initial load
		) {
			// Trigger validation on all name fields
			currentNameValues.forEach(({ paxIndex, fieldKey }) => {
				trigger(`userFields.${paxIndex}.${fieldKey}`);
			});
		}

		lastNameValuesRef.current = currentNameValuesHash;
	}, [values, memoizedSchema, trigger, booking?.customFieldValidationError]);

	return <>{children}</>;
});

FormValidationWrapper.displayName = 'FormValidationWrapper';

const ConfirmEmailField = memo<{
	fieldData: UserField;
	paxIndex: number;
	emailFieldKey: string;
	booking: any;
}>(({ fieldData, paxIndex, emailFieldKey, booking }) => {
	const values = useWatch();
	const { trigger, getValues } = useFormContext();
	const [hasBeenValidated, setHasBeenValidated] = useState(false);

	// Watch for changes in the original email field and trigger validation on confirm email
	const originalEmailValue = values?.userFields?.[paxIndex]?.[emailFieldKey];

	// Memoize the trigger callback to prevent unnecessary re-renders
	const triggerConfirmEmail = useCallback(() => {
		trigger(`userFields.${paxIndex}.confirmEmail`);
	}, [trigger, paxIndex]);

	useEffect(() => {
		// Only trigger validation if the confirm email field has been validated before
		// and there's a value in the original email field
		if (hasBeenValidated && originalEmailValue) {
			triggerConfirmEmail();
		}
	}, [originalEmailValue, hasBeenValidated, triggerConfirmEmail]);

	// Memoize the onBlur handler
	const handleBlur = useCallback(() => {
		if (!hasBeenValidated) {
			setHasBeenValidated(true);
		}
	}, [hasBeenValidated]);

	// Memoize the onChange handler
	const handleChange = useCallback(() => {
		if (hasBeenValidated) {
			triggerConfirmEmail();
		}
	}, [hasBeenValidated, triggerConfirmEmail]);

	return (
		<FormField
			name={`userFields.${paxIndex}.confirmEmail`}
			fieldId='CONFIRM_EMAIL'
			label={strings.PMPCMN_CONFIRM_EMAIL}
			required={fieldData.required}
			description={strings.CPUD_CONFIRM_EMAIL_HELPER_TEXT}
			validationRules={{
				validate: {
					checkRequired: (value: any) => {
						// Only show required error when booking has validation error
						if (
							fieldData.required &&
							booking?.customFieldValidationError &&
							(!value || value.trim().length === 0)
						) {
							return strings.ERROR_IS_REQUIRED;
						}
						return true;
					},
					checkEmail: (value: any) => {
						// Don't show errors for empty/null values on non-required fields
						if (!value || value.trim().length === 0) {
							return true;
						}

						const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

						if (!emailRegex.test(value)) {
							return strings.CPUD_ERROR_EMAIL;
						}

						const originalEmail =
							values?.userFields?.[paxIndex]?.[emailFieldKey];

						if (
							originalEmail &&
							value.toLowerCase() !== originalEmail.toLowerCase()
						) {
							return strings.PMPCMN_VERIFY_EMAIL_ERROR;
						}

						return true;
					},
				},
			}}
		>
			{({
				field,
				fieldId,
				isRequired,
				error,
			}: {
				field: any;
				fieldId: string;
				isRequired: boolean;
				error: string | undefined;
			}) => {
				const { error: errorQAMarker } = getUserFieldQAMarkers(
					QA_MARKERS.CHECKOUT_PAGE.USER_FIELDS.CONFIRM_EMAIL,
				);
				return (
					<ConfirmEmailInput
						error={error}
						value={getValues(`userFields.${paxIndex}.confirmEmail`)}
					>
						<Input
							id={fieldId}
							{...field}
							type='email'
							autoComplete='new-password'
							autoCapitalize='none'
							inputMode='email'
							aria-invalid={!!error}
							inputSize='large'
							aria-required={isRequired}
							aria-describedby={error ? error : undefined}
							error={error}
							disablePaste
							onBlur={(e: any) => {
								field.onBlur(e);
								handleBlur();
							}}
							onChange={(e: any) => {
								field.onChange(e);
								handleChange();
							}}
							data-qa-marker={'confirm-email-input-box'}
							errorQaMarker={errorQAMarker}
						/>
					</ConfirmEmailInput>
				);
			}}
		</FormField>
	);
});

const ConfirmEmailInput = memo<{
	children: React.ReactNode;
	error?: string;
	value: string;
}>(({ children, error, value }) => {
	useTrackErrorEvent({
		error,
		title: strings.PMPCMN_CONFIRM_EMAIL,
		value,
	});
	return children;
});

ConfirmEmailField.displayName = 'ConfirmEmailField';

const PrimaryCustomerForm = memo<{
	schema: MultiUserSchema;
	showTitle: boolean;
	booking: any;
}>(({ schema, showTitle, booking }) => {
	const PRIMARY_PAX_INDEX = 0;
	const userSchema = schema[PRIMARY_PAX_INDEX] || {};
	const fieldEntries = Object.entries(userSchema);

	const values = useWatch();

	return (
		<>
			<Conditional if={showTitle}>
				<Text
					marginY={'space.16'}
					as='h2'
					textStyle={'heading.regular'}
				>
					{strings.PRIMARY_GUEST}
				</Text>
			</Conditional>

			<Box className={styles.formGrid}>
				{fieldEntries.map(([fieldKey, fieldData]) => {
					if (
						fieldData.dataType === FIELD_DATA_TYPE.PICKUP_LOCATION
					) {
						return null;
					}

					const typedFieldData = fieldData as UserField & {
						defaultValue: string;
						type: string;
					};

					const isEmailField = typedFieldData.name
						?.toLowerCase()
						.includes('email');

					const subText = getUserFieldSubText({
						name: typedFieldData.name,
						userCountryCode: values.countryCode,
						description: typedFieldData.description,
					});

					let label;

					const fieldType =
						USER_FIELD_TYPES[
							fieldData.type as keyof typeof USER_FIELD_TYPES
						];

					if (
						isFieldType(
							fieldData,
							FIELD_IDENTIFIERS.PHONE,
							fieldType,
						)
					) {
						label = strings.PHONE_INPUT_FIELD.displayname;
					} else if (
						isFieldType(
							fieldData,
							FIELD_IDENTIFIERS.EMAIL,
							fieldType,
						)
					) {
						label = strings.CPCF_EMAIL.displayname;
					} else {
						label = typedFieldData.displayName;
					}

					const validationRules = createValidationRules(
						typedFieldData,
						PRIMARY_PAX_INDEX,
						fieldKey,
						schema,
						booking,
					);

					return (
						<Fragment key={fieldKey}>
							<FormField
								name={`userFields.${PRIMARY_PAX_INDEX}.${fieldKey}`}
								fieldId={
									typedFieldData.id?.toString() || fieldKey
								}
								label={label}
								required={typedFieldData.required}
								description={subText}
								validationRules={validationRules}
							>
								{({
									field,
									fieldId,
									isRequired,
									error,
								}: {
									field: any;
									fieldId: string;
									isRequired: boolean;
									error: string | undefined;
								}) => (
									<FieldRenderer
										fieldData={typedFieldData}
										field={field}
										hasError={!!error}
										fieldId={fieldId}
										isRequired={isRequired}
										paxIndex={PRIMARY_PAX_INDEX}
										error={error}
										subText={subText}
									/>
								)}
							</FormField>
							{isEmailField && (
								<ConfirmEmailField
									fieldData={typedFieldData}
									paxIndex={PRIMARY_PAX_INDEX}
									emailFieldKey={fieldKey}
									booking={booking}
								/>
							)}
						</Fragment>
					);
				})}
			</Box>
		</>
	);
});

PrimaryCustomerForm.displayName = 'PrimaryCustomerForm';

const SecondaryCustomerForms = memo<{
	schema: MultiUserSchema;
	booking: any;
	pricing: any;
}>(({ schema, booking, pricing }) => {
	const { selectionMap, groupSize } = booking;
	const priceProfile = getPriceProfile(pricing, booking);
	const guestList = getGuestList({
		priceProfile,
		selectionMap,
		groupSize,
	});

	const secondarySchemas = Object.entries(schema).filter(
		([paxIndex]) => Number(paxIndex) > 0,
	);

	if (secondarySchemas.length === 0) {
		return null;
	}

	return (
		<Box marginTop={'space.32'}>
			{secondarySchemas.map(([paxIndex, userSchema]) => (
				<Box key={paxIndex}>
					<Text
						as='h2'
						marginTop={'space.32'}
						marginBottom={'space.16'}
						textStyle={'heading.regular'}
					>
						{guestList[Number(paxIndex)] ||
							strings.formatString(
								strings.GUEST_NUMBER,
								Number(paxIndex),
							)}
					</Text>
					<Box className={styles.formGrid}>
						{Object.entries(userSchema).map(
							([fieldKey, fieldData]) => {
								const typedFieldData =
									fieldData as UserField & {
										defaultValue: string;
										type: string;
									};

								const isEmailField = typedFieldData.name
									?.toLowerCase()
									.includes('email');

								const validationRules = createValidationRules(
									typedFieldData,
									Number(paxIndex),
									fieldKey,
									schema,
									booking,
								);

								return (
									<Fragment key={fieldKey}>
										<FormField
											name={`userFields.${paxIndex}.${fieldKey}`}
											fieldId={
												typedFieldData.id?.toString() ||
												fieldKey
											}
											label={typedFieldData.displayName}
											required={typedFieldData.required}
											description={
												typedFieldData.description
											}
											validationRules={validationRules}
										>
											{({
												field,
												fieldId,
												isRequired,
												error,
											}: {
												field: any;
												fieldId: string;
												isRequired: boolean;
												error: string | undefined;
											}) => (
												<FieldRenderer
													fieldData={typedFieldData}
													field={field}
													hasError={!!error}
													fieldId={fieldId}
													errorId={error}
													isRequired={isRequired}
													paxIndex={Number(paxIndex)}
													error={error}
												/>
											)}
										</FormField>
										{isEmailField && (
											<ConfirmEmailField
												fieldData={typedFieldData}
												paxIndex={Number(paxIndex)}
												emailFieldKey={fieldKey}
												booking={booking}
											/>
										)}
									</Fragment>
								);
							},
						)}
					</Box>
				</Box>
			))}
		</Box>
	);
});

SecondaryCustomerForms.displayName = 'SecondaryCustomerForms';

const CustomPickupLocationForm = memo<{
	booking: any;
	pricing: any;
}>(({ booking, pricing }) => {
	const bookings = useSelector((state: any) => state.bookings);

	const dispatch = useDispatch();

	const onSetUserDetails = useCallback(
		(bookingId: number, userDetails: Array<any[]>) => {
			dispatch(setUserDetails(bookingId, userDetails));
		},
		[dispatch],
	);

	const onSetTourUserDetails = useCallback(
		(bookingId: number, tourId: number, userDetails: Array<any[]>) => {
			dispatch(setTourUserDetails(bookingId, tourId, userDetails));
		},
		[dispatch],
	);

	return (
		<CustomPickupLocationField
			bookings={bookings}
			booking={booking}
			pricing={pricing}
			onSetUserDetails={onSetUserDetails}
			onSetTourUserDetails={onSetTourUserDetails}
			forceValidate={false}
			isCombo={false} // TODO: change this when combo is implemented
		/>
	);
});

CustomPickupLocationForm.displayName = 'CustomPickupLocationForm';

const CustomFieldsDesktop = ({
	addExtraMargin = false,
}: {
	addExtraMargin?: boolean;
}) => {
	const { booking, pricing, id } = useBookingState();
	const { schema } = useCustomFieldsData();

	// Clear session storage when booking is completed
	useEffect(() => {
		if (
			booking?.bookingStatus === 'CONFIRMED' ||
			booking?.bookingStatus === 'SUCCESS'
		) {
			clearSessionStorage(id as string);
		}
	}, [booking?.bookingStatus, id]);

	const hasRemainingCustomerFields = useMemo(() => {
		if (!schema || Object.keys(schema).length === 0) {
			return false;
		}

		// Check if there are secondary passengers (beyond index 0)
		const secondarySchemas = Object.entries(schema).filter(
			([paxIndex]) => Number(paxIndex) > 0,
		);

		return secondarySchemas.length > 0;
	}, [schema]);

	return (
		<Box>
			<RenderOneOf
				positionalConditions={[Boolean(hasRemainingCustomerFields)]}
			>
				<FormSectionHeading
					title={strings.CPUD_ENTER_DETAILS}
					subtitle={strings.USER_FIELDS.SUB_HEADING_REMAINING}
					addExtraMargin={addExtraMargin}
					qaMarker={QA_MARKERS.CHECKOUT_PAGE.USER_FIELDS.TITLE}
				/>

				<FormSectionHeading
					title={strings.LEAD_GUEST_DETAILS}
					subtitle={strings.USER_FIELDS.SUB_HEADING_PRIMARY}
					addExtraMargin={addExtraMargin}
					qaMarker={QA_MARKERS.CHECKOUT_PAGE.USER_FIELDS.TITLE}
				/>
			</RenderOneOf>

			<Box className={styles.formWrapper}>
				<Form<FormData>
					onSubmit={() => {}}
					options={{
						mode: booking?.customFieldValidationError
							? 'onChange'
							: 'onBlur',
						reValidateMode: 'onChange',
						shouldFocusError: true,
						criteriaMode: 'firstError',
						shouldUseNativeValidation: false,
					}}
				>
					<FormValidationWrapper schema={schema}>
						<Box>
							<PrimaryCustomerForm
								schema={schema}
								showTitle={hasRemainingCustomerFields}
								booking={booking}
							/>
						</Box>
						<Box>
							<SecondaryCustomerForms
								schema={schema}
								booking={booking}
								pricing={pricing}
							/>
						</Box>
						<Box>
							<CustomPickupLocationForm
								booking={booking}
								pricing={pricing}
							/>
						</Box>
					</FormValidationWrapper>
				</Form>
			</Box>
		</Box>
	);
};

export default CustomFieldsDesktop;
