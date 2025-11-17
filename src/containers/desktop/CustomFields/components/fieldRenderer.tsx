import {
	memo,
	useCallback,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { useFormContext } from 'react-hook-form';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { parsePhoneNumber } from 'libphonenumber-js';

import { Box, Dropdown, Icon, Input, Text } from '@headout/eevee';
import { PhoneInput } from '@headout/eevee/form';
import SvgChevronDown from '@headout/onix/web/ui/chevron/stroke/ChevronDown';
import { css, cx } from '@headout/pixie/css';

import { useTrackErrorEvent } from 'Containers/common/fields/useTrackErrorEvent';

import { trackCheckoutFieldAdded } from 'Utils/analytics';
import {
	getUserFieldQaMarker,
	getUserFieldQAMarkers,
	UserFieldQAMarkerType,
} from 'Utils/bookingFlowUtils';
import { getCurrentCountryCode, getUserGeoLocation } from 'Utils/stateUtils';

import { TRIGGERED_BY } from 'Constants/analytics';
import { PREFERRED_COUNTRIES_CODES } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { FIELD_IDENTIFIERS, USER_FIELD_TYPES } from '../constants';
import { isFieldType, useFormFieldUpdater } from '../hooks';
import { styles } from '../styles';
import type { FieldRendererProps, UserField } from '../types';

// Constants
const NO_RESULTS_MESSAGE = 'No options found';

// Phone field constants
const MAX_PREFERRED_COUNTRIES = 4;

// Phone field types
interface DropdownFieldProps {
	fieldData: UserField;
	field: any;
	error?: string;
	isRequired: boolean;
	qaMarker: string;
	subText?: string;
}

interface SearchState {
	query: string;
	isActive: boolean;
}

interface PhoneFieldProps {
	error?: string;
	fieldName: string;
	paxIndex: number;
	qaMarker: string;
	errorQaMarker: string;
	fieldData: UserField;
}

interface PhoneValidationState {
	hasBeenValidated: boolean;
}

const DropdownField = memo<DropdownFieldProps>(
	({ fieldData, field, error, isRequired, qaMarker, subText }) => {
		const { watch } = useFormContext<FormData>();
		const { updateField } = useFormFieldUpdater();
		const currentValue = watch(field?.name || '');
		const [searchState, setSearchState] = useState<SearchState>({
			query: '',
			isActive: false,
		});

		const filteredOptions = useMemo(() => {
			if (!fieldData.userFieldOptions) return [];

			if (!searchState.isActive || searchState.query.trim() === '') {
				return fieldData.userFieldOptions;
			}

			const query = searchState.query.toLowerCase();
			return fieldData.userFieldOptions.filter(option =>
				(option.label || option.value).toLowerCase().includes(query),
			);
		}, [
			fieldData.userFieldOptions,
			searchState.query,
			searchState.isActive,
		]);

		useTrackErrorEvent({
			error,
			title: fieldData.displayName,
			value: currentValue,
		});

		// Event handlers
		const handleSelect = useCallback(
			(optionValue: string) => {
				trackCheckoutFieldAdded({
					fieldName: fieldData.displayName,
					fieldValue: optionValue,
					triggeredBy: TRIGGERED_BY.USER,
				});
				updateField(field.name, optionValue);
				// Reset search state when option is selected
				setSearchState({ query: '', isActive: false });
			},
			[updateField, field?.name, fieldData?.displayName],
		);

		// Memoized dropdown options
		const dropdownOptions = useMemo(
			() =>
				filteredOptions.map(option => (
					<Dropdown.Item
						key={option.value}
						className={styles.dropdownListItem}
						onSelect={() => handleSelect(option.value)}
						data-qa-marker={qaMarker}
					>
						<Box>{option.label || option.value}</Box>
					</Dropdown.Item>
				)),
			[filteredOptions, handleSelect, qaMarker],
		);

		// Memoized no results message
		const noResultsMessage = useMemo(() => {
			if (!searchState.isActive || filteredOptions.length > 0)
				return null;

			return (
				<Box className={styles.noResults}>
					<Text textStyle='ui.label.medium' color='core.grey.500'>
						{NO_RESULTS_MESSAGE}
					</Text>
				</Box>
			);
		}, [searchState.isActive, filteredOptions.length]);

		return (
			<Dropdown.Root>
				<Dropdown.Trigger
					aria-invalid={!!error}
					aria-required={isRequired}
					aria-describedby={error || undefined}
					className={cx(
						styles.dropdownTrigger,
						!!error && styles.errorStyles,
						!(subText && subText !== '') &&
							css({
								marginTop: 'space.8',
							}),
					)}
				>
					<Text
						as='span'
						translate='no'
						className={'notranslate'}
						textStyle='ui.label.large'
					>
						{currentValue || strings.CPUD_DROPDOWN_HELP}
					</Text>
					<Icon svg={SvgChevronDown} height='14px' width='14px' />
				</Dropdown.Trigger>
				{error && (
					<Text
						className={css({
							position: 'absolute',
							top: '100%',
							left: '0',
							marginTop: 'space.2',
						})}
						textStyle='ui.label.small'
						color='semantic.text.destructive'
					>
						{error}
					</Text>
				)}
				<Dropdown.Portal>
					<Dropdown.Content
						style={{
							width: 'var(--radix-dropdown-menu-trigger-width)',
							maxHeight:
								'var(--radix-dropdown-menu-content-available-height)',
							padding: '0',
						}}
						collisionPadding={{
							top: 100,
							bottom: 16,
						}}
					>
						{dropdownOptions}
						{noResultsMessage}
					</Dropdown.Content>
				</Dropdown.Portal>
			</Dropdown.Root>
		);
	},
);

const PhoneField = memo<PhoneFieldProps>(
	({ error, fieldName, qaMarker, errorQaMarker, fieldData }) => {
		const { updateField } = useFormFieldUpdater();
		const { trigger, setValue, getValues } = useFormContext();
		const [validationState, setValidationState] =
			useState<PhoneValidationState>({
				hasBeenValidated: false,
			});

		const router = useRouter();
		const ref = useRef<any>(null);

		// Memoized country selection logic
		const { userCountryCode } = useSelector(state =>
			getUserGeoLocation(state),
		);
		const currentCountryCode = useSelector(state =>
			getCurrentCountryCode(state),
		);

		useLayoutEffect(() => {
			const parsedValue = sessionStorage.getItem(
				`custom_fields_${router?.query?.id}`,
			);

			if (parsedValue) {
				const parsedValueObj = JSON.parse(parsedValue);
				if (parsedValueObj?.userFields?.[0]?.PHONE) {
					const phoneNumber = parsedValueObj.userFields[0].PHONE;
					ref?.current?.handleAutocomplete(phoneNumber);
				}
			}
		}, []);

		useTrackErrorEvent({
			error,
			title: fieldData?.displayName,
			value: getValues(fieldName),
		});

		const defaultCountry = useMemo(
			() =>
				userCountryCode
					? userCountryCode.toLowerCase()
					: currentCountryCode,
			[userCountryCode, currentCountryCode],
		);

		const preferredCountries = useMemo(() => {
			if (!userCountryCode) return PREFERRED_COUNTRIES_CODES;

			return [
				defaultCountry,
				currentCountryCode.toLowerCase(),
				...PREFERRED_COUNTRIES_CODES,
			];
		}, [userCountryCode, defaultCountry, currentCountryCode]);

		const trimmedPreferredCountries = useMemo(
			() =>
				Array.from(new Set(preferredCountries)).slice(
					0,
					MAX_PREFERRED_COUNTRIES,
				),
			[preferredCountries],
		);

		// Phone number validation helpers

		const parsePhoneNumberSafely = useCallback(
			(phoneValue: string, country: any) => {
				if (!phoneValue) return '';

				// Remove all special characters except the starting +
				const cleanedPhoneValue = phoneValue.startsWith('+')
					? '+' + phoneValue.slice(1).replace(/[^\d]/g, '')
					: phoneValue.replace(/[^\d]/g, '');

				try {
					const parsedNumber = parsePhoneNumber(
						cleanedPhoneValue,
						country,
					);
					if (parsedNumber?.number) {
						return parsedNumber.number;
					}

					// If parsing fails but we have a country, try to format with country code
					if (
						country &&
						cleanedPhoneValue &&
						!cleanedPhoneValue.startsWith('+')
					) {
						try {
							const withCountryCode = parsePhoneNumber(
								cleanedPhoneValue,
								country,
							);
							if (withCountryCode?.number) {
								return withCountryCode.number;
							}
						} catch (countryError) {
							// If country-specific parsing fails, fall back to original logic
						}
					}

					// If we have a + prefix, preserve it
					return cleanedPhoneValue.startsWith('+')
						? cleanedPhoneValue
						: `+${cleanedPhoneValue}`;
				} catch (error) {
					// Handle parsing errors for incomplete phone numbers during typing
					// Preserve the + prefix if it exists
					return cleanedPhoneValue.startsWith('+')
						? cleanedPhoneValue
						: `+${cleanedPhoneValue}`;
				}
			},
			[],
		);

		// Event handlers
		const handleChange = useCallback(
			async (phoneValue: string, country: any) => {
				const value = parsePhoneNumberSafely(phoneValue, country);

				setValue(fieldName, value, {
					shouldValidate: false,
					shouldTouch: false,
					shouldDirty: true,
				});

				// Validate on change only if field has been validated before
				if (validationState.hasBeenValidated) {
					await updateField(fieldName, value, { validate: false });
					await trigger(fieldName);
				}
			},
			[
				setValue,
				fieldName,
				validationState.hasBeenValidated,
				parsePhoneNumberSafely,
				updateField,
				trigger,
			],
		);

		const handleBlur = useCallback(
			async (phoneValue: string, country: any) => {
				try {
					const value = parsePhoneNumberSafely(phoneValue, country);
					await updateField(fieldName, value);
					await trigger(fieldName);

					trackCheckoutFieldAdded({
						fieldName: fieldData?.displayName,
						fieldValue: phoneValue,
						triggeredBy: TRIGGERED_BY.USER,
					});

					// Mark as validated so future changes will trigger validation
					if (!validationState.hasBeenValidated) {
						setValidationState(prev => ({
							...prev,
							hasBeenValidated: true,
						}));
					}
				} catch (error) {
					// Do nothing
				}

				// Parse and validate phone number only on blur
			},
			[
				updateField,
				fieldName,
				trigger,
				validationState.hasBeenValidated,
				parsePhoneNumberSafely,
			],
		);

		return (
			<PhoneInput
				id='phone'
				name={fieldName}
				ref={ref}
				defaultCountry={defaultCountry}
				preferredCountries={trimmedPreferredCountries}
				onChange={handleChange}
				onBlur={handleBlur}
				className={error ? 'error' : ''}
				error={error}
				data-qa-marker={qaMarker}
				errorQaMarker={errorQaMarker}
				ariaDescribedBy={error || undefined}
			/>
		);
	},
);

// Conditional validation input constants
const DEFAULT_INPUT_TYPE = 'text';

// Conditional validation input types
interface ConditionalValidationInputProps {
	fieldName: string;
	field: any;
	fieldId: string;
	error?: string;
	isRequired: boolean;
	type?: string;
	disablePaste?: boolean;
	qaMarker: string;
	errorQaMarker: string;
	subText?: string;
	fieldData: UserField;
}

interface ValidationState {
	hasBeenValidated: boolean;
}

const ConditionalValidationInput = memo<ConditionalValidationInputProps>(
	({
		fieldName,
		field,
		error,
		fieldId,
		isRequired,
		type = DEFAULT_INPUT_TYPE,
		disablePaste = false,
		qaMarker,
		errorQaMarker,
		subText,
		fieldData,
	}) => {
		const { trigger, getValues } = useFormContext();
		const [validationState, setValidationState] = useState<ValidationState>(
			{
				hasBeenValidated: false,
			},
		);

		useTrackErrorEvent({
			error,
			title: fieldData?.displayName,
			value: getValues(fieldName),
		});

		// Event handlers
		const handleChange = useCallback(
			async (event: React.ChangeEvent<HTMLInputElement>) => {
				// Call the original onChange from field
				field.onChange(event);

				// If field has been validated before, validate on change for immediate feedback
				if (validationState.hasBeenValidated) {
					await trigger(fieldName);
				}
			},
			[field, validationState.hasBeenValidated, fieldName, trigger],
		);

		const handleBlur = useCallback(
			async (event: React.FocusEvent<HTMLInputElement>) => {
				// Call the original onBlur from field
				field.onBlur(event);

				const newValue = event.target.value;

				trackCheckoutFieldAdded({
					fieldName: fieldData?.displayName,
					fieldValue: newValue,
					triggeredBy: TRIGGERED_BY.USER,
				});

				// Always validate on blur (this is our default behavior)
				await trigger(fieldName);

				// Mark as validated so future changes will trigger validation
				if (!validationState.hasBeenValidated) {
					setValidationState(prev => ({
						...prev,
						hasBeenValidated: true,
					}));
				}
			},
			[
				field,
				fieldName,
				trigger,
				validationState.hasBeenValidated,
				fieldData.displayName,
			],
		);

		return (
			<Box
				className={
					!(subText && subText !== '')
						? css({
								marginTop: 'space.8',
						  })
						: ''
				}
			>
				<Input
					id={fieldId}
					name={field.name}
					value={field.value}
					onChange={handleChange}
					inputSize='large'
					onBlur={handleBlur}
					ref={field.ref}
					type={type}
					error={error}
					data-qa-marker={qaMarker}
					aria-invalid={!!error}
					aria-required={isRequired}
					disablePaste={disablePaste}
					errorQaMarker={errorQaMarker}
					aria-describedby={error || undefined}
					{...(type === 'email' && {
						autoCapitalize: 'none',
						inputMode: 'email',
					})}
				/>
			</Box>
		);
	},
);

export const FieldRenderer = memo<FieldRendererProps>(
	({ fieldData, field, fieldId, isRequired, paxIndex, error, subText }) => {
		if (
			fieldData.dataType === 'ENUM' &&
			fieldData.userFieldOptions?.length > 0
		) {
			return (
				<DropdownField
					fieldData={fieldData}
					field={field}
					error={error}
					isRequired={isRequired}
					qaMarker={getUserFieldQaMarker(
						fieldData.displayName,
						UserFieldQAMarkerType.INPUT_BOX,
					)}
					subText={subText}
				/>
			);
		}

		const fieldType =
			USER_FIELD_TYPES[fieldData.type as keyof typeof USER_FIELD_TYPES];

		if (isFieldType(fieldData, FIELD_IDENTIFIERS.PHONE, fieldType)) {
			return (
				<PhoneField
					fieldData={fieldData}
					error={error}
					fieldName={field.name}
					paxIndex={paxIndex}
					qaMarker={getUserFieldQaMarker(
						fieldData.displayName,
						UserFieldQAMarkerType.INPUT_BOX,
					)}
					errorQaMarker={
						getUserFieldQAMarkers(
							fieldData.displayName.toLowerCase(),
						).error
					}
				/>
			);
		}

		if (isFieldType(fieldData, FIELD_IDENTIFIERS.EMAIL, fieldType)) {
			return (
				<ConditionalValidationInput
					fieldName={field.name}
					field={field}
					fieldId={fieldId}
					disablePaste={true}
					error={error}
					isRequired={isRequired}
					type='email'
					qaMarker={getUserFieldQaMarker(
						fieldData.displayName,
						UserFieldQAMarkerType.INPUT_BOX,
					)}
					subText={subText}
					errorQaMarker={
						getUserFieldQAMarkers(
							fieldData.displayName.toLowerCase(),
						).error
					}
					fieldData={fieldData}
				/>
			);
		}

		if (isFieldType(fieldData, FIELD_IDENTIFIERS.INTEGER, fieldType)) {
			return (
				<ConditionalValidationInput
					fieldName={field.name}
					field={field}
					fieldId={fieldId}
					error={error}
					isRequired={isRequired}
					type='number'
					qaMarker={getUserFieldQaMarker(
						fieldData.displayName,
						UserFieldQAMarkerType.INPUT_BOX,
					)}
					errorQaMarker={
						getUserFieldQAMarkers(fieldData.displayName).error
					}
					subText={subText}
					fieldData={fieldData}
				/>
			);
		}

		return (
			<ConditionalValidationInput
				fieldName={field.name}
				field={field}
				fieldId={fieldId}
				error={error}
				isRequired={isRequired}
				type='text'
				qaMarker={getUserFieldQaMarker(
					fieldData.displayName,
					UserFieldQAMarkerType.INPUT_BOX,
				)}
				errorQaMarker={getUserFieldQaMarker(
					fieldData.displayName,
					UserFieldQAMarkerType.ERROR,
				)}
				subText={subText}
				fieldData={fieldData}
			/>
		);
	},
);

FieldRenderer.displayName = 'FieldRenderer';
DropdownField.displayName = 'DropdownField';
ConditionalValidationInput.displayName = 'ConditionalValidationInput';
PhoneField.displayName = 'PhoneField';
