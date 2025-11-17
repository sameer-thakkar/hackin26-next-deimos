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

import Conditional from 'Components/common/conditional';

import { trackCheckoutFieldAdded } from 'Utils/analytics';
import {
	getUserFieldQaMarker,
	getUserFieldQAMarkers,
	UserFieldQAMarkerType,
} from 'Utils/bookingFlowUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentCountryCode, getUserGeoLocation } from 'Utils/stateUtils';

import { TRIGGERED_BY } from 'Constants/analytics';
import { PREFERRED_COUNTRIES_CODES } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { FIELD_IDENTIFIERS, USER_FIELD_TYPES } from '../constants';
import { isFieldType, useFormFieldUpdater } from '../hooks';
import { styles } from '../styles';
import type { FieldRendererProps, UserField } from '../types';

const NO_RESULTS_MESSAGE = 'No options found';

const MAX_PREFERRED_COUNTRIES = 4;
const LABEL_BUFFER = 44;

type BottomBarProps = {
	type: 'success' | 'info';
	description: string;
	icon?: React.ReactNode;
};

const dropdownFieldContainerStyles = css({
	position: 'relative',
	width: '100%',
});

const dropdownFieldContainerWithSubTextStyles = css({
	position: 'relative',
	width: '100%',
});

const mobileDropdownTriggerStyles = css({
	padding: '16px 12px',
	marginTop: '0 !important',
	position: 'relative',
	minHeight: '56px',
	border: '1px solid !important',
	display: 'flex',
	alignItems: 'center',
});

const mobileDropdownTriggerMultiLineStyles = css({
	// Base styles for multi-line labels (applies in all states)
});

const mobileDropdownTriggerMultiLineFocusedStyles = css({
	minHeight: '72px',
	paddingTop: '8px !important',
	paddingBottom: '8px !important',
	alignItems: 'flex-start !important',
});

const mobileDropdownTriggerErrorStyles = css({
	borderColor: 'semantic.surface.dark.error !important',
	marginBottom: '16px',
});

const mobileDropdownTriggerOpenStyles = css({
	borderColor: 'semantic.border.primary !important',
});

const mobileDropdownTriggerClosedStyles = css({
	borderColor: 'semantic.dividers.dark !important',
});

const mobileLabelStyles = css({
	position: 'absolute',
	left: '12px',
	top: '50%',
	transform: 'translateY(-50%)',
	color: 'core.grey.700',
	transition: 'all 0.2s ease-in-out',
	pointerEvents: 'none',
	zIndex: 1,
	backgroundColor: 'white',
	fontSize: '14px',
	maxWidth: 'calc(100% - 40px)',
	whiteSpace: 'normal',
	wordWrap: 'break-word',
});

const mobileLabelMultiLineStyles = css({
	overflow: 'hidden',
	textOverflow: 'ellipsis',
});

const mobileLabelMultiLineFocusedStyles = css({
	top: '8px !important',
	transform: 'none !important',
});

const mobileLabelFocusedStyles = css({
	position: 'absolute',
	left: '12px',
	top: '7px',
	transform: 'none',
	color: 'semantic.text.primary',
	transition: 'all 0.2s ease-in-out',
	pointerEvents: 'none',
	zIndex: 1,
	backgroundColor: 'white',
	fontSize: '12px',
	maxWidth: 'calc(100% - 40px)',
	whiteSpace: 'normal',
	wordWrap: 'break-word',
});

const mobileLabelOpenStyles = css({
	color: 'semantic.text.primary',
});

const mobileLabelClosedStyles = css({
	color: 'core.grey.700',
});

const mobileLabelErrorStyles = css({
	color: 'semantic.surface.dark.error !important',
});

const mobileValueTextStyles = css({
	position: 'absolute',
	left: '12px',
	top: '50%',
	transform: 'translateY(-50%)',
	width: 'calc(100% - 40px)',
	overflow: 'hidden',
	textOverflow: 'ellipsis',
	whiteSpace: 'nowrap',
	zIndex: 0,
	paddingTop: '12px',
});

const mobileValueTextMultiLineStyles = css({
	paddingTop: '36px',
	top: '8px !important',
	transform: 'none !important',
});

const desktopValueTextStyles = css({
	overflow: 'hidden',
	textOverflow: 'ellipsis',
	whiteSpace: 'nowrap',
	zIndex: 0,
	textStyle: 'ui.label.large',
});

const chevronIconStyles = css({
	position: 'absolute',
	right: '12px',
	top: '50%',
	transform: 'translateY(-50%)',
	zIndex: 1,
});

const errorTextStyles = css({
	position: 'absolute',
	top: '100%',
	left: '0',
	marginTop: 'space.2',
});

const noResultsStyles = css({});

const inputContainerStyles = css({
	marginTop: 'space.8',
});

const inputContainerWithSubTextStyles = css({});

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
	label?: string;
	description?: string;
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
		const [isFocused, setIsFocused] = useState(false);
		const [isOpen, setIsOpen] = useState(false);

		const isMobile = !PlatformUtils.isDesktop();
		const isMultiLineLabel = fieldData?.displayName?.length > LABEL_BUFFER;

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

		const handleSelect = useCallback(
			(optionValue: string) => {
				trackCheckoutFieldAdded({
					fieldName: fieldData.displayName,
					fieldValue: optionValue,
					triggeredBy: TRIGGERED_BY.USER,
				});
				updateField(field.name, optionValue);
				setSearchState({ query: '', isActive: false });
			},
			[updateField, field?.name, fieldData?.displayName],
		);

		const handleFocus = useCallback(() => {
			setIsFocused(true);
		}, []);

		const handleBlur = useCallback(() => {
			if (!isOpen) {
				setIsFocused(false);
			}
		}, [isOpen]);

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

		const noResultsMessage = useMemo(() => {
			if (!searchState.isActive || filteredOptions.length > 0)
				return null;

			return (
				<Box className={noResultsStyles}>
					<Text textStyle='ui.label.medium' color='core.grey.500'>
						{NO_RESULTS_MESSAGE}
					</Text>
				</Box>
			);
		}, [searchState.isActive, filteredOptions.length]);

		const hasValue = !!currentValue;
		const shouldFloatLabel = isFocused || hasValue || isOpen;

		return (
			<Box
				className={
					subText && subText !== ''
						? dropdownFieldContainerWithSubTextStyles
						: dropdownFieldContainerStyles
				}
			>
				<Dropdown.Root onOpenChange={setIsOpen}>
					<Dropdown.Trigger
						aria-invalid={!!error}
						aria-required={isRequired}
						aria-describedby={error || undefined}
						onFocus={handleFocus}
						onBlur={handleBlur}
						className={cx(
							styles.dropdownTrigger,
							!!error && styles.errorStyles,
							isMobile &&
								cx(
									mobileDropdownTriggerStyles,
									isOpen
										? mobileDropdownTriggerOpenStyles
										: mobileDropdownTriggerClosedStyles,
									!!error && mobileDropdownTriggerErrorStyles,
									isMultiLineLabel &&
										mobileDropdownTriggerMultiLineStyles,
									shouldFloatLabel &&
										isMultiLineLabel &&
										mobileDropdownTriggerMultiLineFocusedStyles,
								),
						)}
					>
						<Conditional if={isMobile}>
							<Text
								as='span'
								className={cx(
									shouldFloatLabel
										? mobileLabelFocusedStyles
										: mobileLabelStyles,
									isOpen
										? mobileLabelOpenStyles
										: mobileLabelClosedStyles,
									!!error && mobileLabelErrorStyles,
									isMultiLineLabel &&
										mobileLabelMultiLineStyles,
									shouldFloatLabel &&
										isMultiLineLabel &&
										mobileLabelMultiLineFocusedStyles,
									css({
										color: isOpen
											? 'semantic.text.primary'
											: 'semantic.text.grey.2 !important',
									}),
								)}
								textStyle='ui.label.small'
								style={
									isMultiLineLabel
										? {
												display: '-webkit-box',
												WebkitLineClamp: 2,
												WebkitBoxOrient: 'vertical',
										  }
										: undefined
								}
							>
								{fieldData.displayName}
							</Text>
						</Conditional>

						{currentValue && currentValue !== '' && isMobile && (
							<Text
								as='span'
								translate='no'
								className={cx(
									'notranslate',
									mobileValueTextStyles,
									isMultiLineLabel &&
										mobileValueTextMultiLineStyles,
								)}
								textStyle={
									isMobile
										? 'ui.label.medium'
										: 'ui.label.large'
								}
							>
								{currentValue}
							</Text>
						)}

						<Conditional if={!isMobile}>
							<Text
								as='span'
								translate='no'
								className={cx(
									'notranslate',
									desktopValueTextStyles,
								)}
							>
								{currentValue}
							</Text>
						</Conditional>

						<Icon
							svg={SvgChevronDown}
							height='14px'
							width='14px'
							className={chevronIconStyles}
						/>
					</Dropdown.Trigger>
					{error && (
						<Text
							className={errorTextStyles}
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
								padding: '0',
							}}
						>
							{dropdownOptions}
							{noResultsMessage}
						</Dropdown.Content>
					</Dropdown.Portal>
				</Dropdown.Root>
			</Box>
		);
	},
);

const PhoneField = memo<PhoneFieldProps>(
	({ error, fieldName, qaMarker, errorQaMarker, fieldData, label }) => {
		const { updateField } = useFormFieldUpdater();
		const { trigger, setValue, getValues } = useFormContext();
		const [validationState, setValidationState] =
			useState<PhoneValidationState>({
				hasBeenValidated: false,
			});

		const isMobile = !PlatformUtils.isDesktop();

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
		}, [router?.query?.id]);

		useTrackErrorEvent({
			error,
			title: fieldName,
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
				fieldData?.displayName,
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
				isMobile={isMobile}
				floatingLabel={isMobile}
				label={label}
				inputSize={isMobile ? 'small' : 'large'}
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
	label?: string;
	description?: string;
	isEmailField?: boolean;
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
		label,
		isEmailField,
	}) => {
		const { trigger, getValues } = useFormContext();
		const [validationState, setValidationState] = useState<ValidationState>(
			{
				hasBeenValidated: false,
			},
		);

		const isMobile = !PlatformUtils.isDesktop();

		useTrackErrorEvent({
			error,
			title: fieldName,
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

		let bottomBar: BottomBarProps | undefined = undefined;

		if (isEmailField && !error) {
			const fieldValue = getValues(field?.name || '');

			const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
			if (fieldValue && emailRegex.test(fieldValue) && isMobile) {
				bottomBar = {
					type: 'success',
					description: strings.formatString(
						strings.MWEB_CHECKOUT_PAGE.EMAIL_DESTINATION,
						<b>{fieldValue}</b>,
					),
				};
			}
		}

		return (
			<Box
				className={
					!(subText && subText !== '')
						? inputContainerStyles
						: inputContainerWithSubTextStyles
				}
			>
				<Input
					id={fieldId}
					name={field.name}
					value={field.value}
					onChange={handleChange}
					inputSize={isMobile ? 'small' : 'large'}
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
					floatingLabel={isMobile}
					label={label}
					bottomBar={bottomBar}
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
	({
		fieldData,
		field,
		fieldId,
		isRequired,
		paxIndex,
		error,
		subText,
		label,
		description,
	}) => {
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
							fieldData?.displayName?.toLowerCase(),
						).error
					}
					label={label}
					description={description}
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
					label={label}
					description={description}
					isEmailField={true}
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
					label={
						!PlatformUtils.isDesktop()
							? `${label} (${subText})`
							: label
					}
					description={description}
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
				label={
					!PlatformUtils.isDesktop() && subText
						? `${label} (${subText})`
						: label
				}
				description={description}
			/>
		);
	},
);

FieldRenderer.displayName = 'FieldRenderer';
DropdownField.displayName = 'DropdownField';
ConditionalValidationInput.displayName = 'ConditionalValidationInput';
PhoneField.displayName = 'PhoneField';
