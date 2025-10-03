import { memo, useCallback, useEffect, useMemo, useRef } from 'react';
import { useFormContext, useFormState, useWatch } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { trackCheckoutFieldAdded } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { getUser } from 'Utils/stateUtils';

import { setUserDetails } from 'Actions/booking';

import { TRIGGERED_BY } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import type { MultiUserSchema, UserField } from '../types';
import { loadFromSessionStorage, saveToSessionStorage } from '../utils/storage';
import { isNameField, validateUserFields } from '../utils/validation';

interface FormValidationWrapperProps {
	schema: MultiUserSchema;
	children: React.ReactNode;
}

export const FormValidationWrapper = memo<FormValidationWrapperProps>(
	({ schema, children }) => {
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
		const isMobile = !PlatformUtils.isDesktop();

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
			if (
				user?.name &&
				memoizedSchema[0] &&
				!hasAutoFilledRef.current.name
			) {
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
					const currentEmailValue =
						primaryUserValues?.[emailFieldKey];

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
				isMobile,
			);

			const valuesHash = JSON.stringify(processedValues);

			if (valuesHash !== lastProcessedValuesRef.current) {
				lastProcessedValuesRef.current = valuesHash;
				updateUserDetails(processedValues);
			}
		}, [
			values,
			errors,
			memoizedSchema,
			updateUserDetails,
			dispatch,
			id,
			isMobile,
		]);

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
		}, [
			values,
			memoizedSchema,
			trigger,
			booking?.customFieldValidationError,
		]);

		return <>{children}</>;
	},
);

FormValidationWrapper.displayName = 'FormValidationWrapper';
