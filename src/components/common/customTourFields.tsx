import React from 'react';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Dropdown from '@headout/aer/src/atoms/Dropdown';
import Input from '@headout/aer/src/atoms/Input';
import FormElement from '@headout/aer/src/molecules/FormElement';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { FloatingDropdown } from 'Containers/common/fields/floatingDropdown';
import { FloatingTextField } from 'Containers/common/fields/floatingTextField';
import {
	FormFieldsLayout,
	HeadingSmall,
	UserFieldsLayout,
} from 'Containers/mobile/customFields.style';

import Conditional from 'Components/common/conditional';

import { ErrorIcon } from 'Assets/svg/checkout/error';

import {
	getUserFieldQaMarker,
	UserFieldQAMarkerType,
} from 'Utils/bookingFlowUtils';
import {
	getGuestList,
	getTourPriceProfile,
	getTourSelectionState,
	getTourUserFields,
} from 'Utils/bookingUtils';
import { getDisplayName } from 'Utils/userFieldsUtils';
import { checkFullName, validateUniqueFullName } from 'Utils/validationUtils';

import { FIELD_DATA_TYPE, FIELD_NAME } from 'Constants/constants';
import { strings } from 'Constants/strings';

import ChevronDown from 'Static/svg/desktop/chevronDown.svg';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const CustomTourFieldsWrapper = styled.div`
	width: 100%;

	@media (max-width: 768px) {
		margin-bottom: 1.5rem;
	}
`;

const FieldWrapper = styled.div`
	margin-top: 32px;
	width: calc(50% - 12px);
	display: flex;
	flex-direction: column;
	justify-content: flex-end;

	&:nth-child(even) {
		margin-right: 0;
	}

	@media (max-width: 768px) {
		width: 100%;
		margin-top: 1.5rem;
		margin-right: 0;
	}
`;

const GuestFieldsContainer = styled.div`
	@media (min-width: 768px) {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
	}
`;

const GuestTitle = styled.div<{ $isMobile: boolean }>`
	margin-top: ${({ $isMobile }) => ($isMobile ? '2.25rem' : '2.625rem')};
	${({ $isMobile }) =>
		getFontDetailsByLabel(
			$isMobile ? TYPE_LABELS.HEADING_SMALL : TYPE_LABELS.HEADING_REGULAR,
		)};
	color: ${colors.GREY['44']};
`;

const CustomTourFields = ({
	booking,
	pricing,
	setUserDetails,
	tourId,
	forceValidate,
	isMobile = false,
	children,
	lang,
	paxTypes,
}: any) => {
	const userFields = getTourUserFields(booking, tourId);

	if (!userFields) return null;

	const handleBlur = ({ index, guestIndex, value }: any) => {
		const { id } = booking;
		const newUserFields = cloneDeep(userFields);
		newUserFields[guestIndex][index].value = value;
		newUserFields[guestIndex][index].edited = true;
		setUserDetails(id, tourId, newUserFields);
	};

	const getField = (field: any, index: any, guestIndex: any) => {
		const {
			displayName,
			dataType,
			name,
			required,
			value,
			description = '',
		} = field;

		// Do not render pickup location field on checkout page
		if (dataType === FIELD_DATA_TYPE.PICKUP_LOCATION) return null;

		if (name !== FIELD_NAME.CUSTOM && guestIndex === 0) return null;

		let displayNameLabel = getDisplayName(displayName, lang);
		let customID;
		if (displayNameLabel) {
			customID = `${displayNameLabel
				.replace(' ', '-')
				.toLowerCase()}-${guestIndex}`;
		}

		const checkErrorMessage = (inputValue: any) =>
			inputValue?.trim()?.length < 1 &&
			required &&
			forceValidate &&
			strings.ERROR_IS_REQUIRED;

		const onBlur = (inputValue: any) => {
			handleBlur({
				index,
				guestIndex,
				value: inputValue,
				edited: true,
			});
		};

		let showErrorMessage = checkErrorMessage(value);

		if (name === FIELD_NAME.NAME) {
			const validateFullName = (ipValue: string) => {
				const hasFullName = checkFullName(ipValue);

				if (!hasFullName && required && forceValidate) {
					return strings.CPUD_ERROR_NAME;
				}

				return validateUniqueFullName({
					userFields,
					currentSelectionIndex: guestIndex,
				});
			};
			showErrorMessage = showErrorMessage || validateFullName(value);
		}

		if (dataType === 'ENUM') {
			const values = field?.userFieldOptions;
			let selectedIndex = null as any;

			const formattedValues = values?.map((valueObject: any) => {
				const rawValue = valueObject;
				rawValue.label = rawValue.value;

				return rawValue;
			});

			for (let i = 0; i < formattedValues.length; i++) {
				if (
					formattedValues[i].enFallbackValue === value ||
					formattedValues[i].value === value
				) {
					selectedIndex = i;
					break;
				}
			}

			const dropDownChangeHandler = (optionObject: any) => {
				// Preference to enFallbackValue not the translated string i.e value which is rendered
				const selectedValue =
					optionObject.enFallbackValue || optionObject.value;
				handleBlur({
					index,
					guestIndex,
					value: selectedValue,
				});
			};

			const selectedValue =
				(selectedIndex >= 0 ? formattedValues[selectedIndex] : null) ??
				value ??
				null;

			return (
				<>
					{isMobile ? (
						<FloatingDropdown
							title={displayNameLabel}
							subtitle={description ?? ''}
							error={showErrorMessage}
							optionSelected={!!selectedValue}
						>
							{({ onBlur, onFocus, chevronStroke }) => (
								<Dropdown
									key={index}
									handleChange={dropDownChangeHandler}
									value={selectedValue}
									isSearchable
									options={formattedValues}
									onFocus={onFocus}
									onBlur={onBlur}
									noOptionsText={
										strings.MWEB_CHECKOUT_PAGE
											.UNAVAILABLE_OPTION
									}
									chevronStroke={chevronStroke}
									unStyled
									wrapperProps={{
										'data-qa-marker': getUserFieldQaMarker(
											displayNameLabel,
											UserFieldQAMarkerType.DROP_DOWN,
											guestIndex,
										),
									}}
								/>
							)}
						</FloatingDropdown>
					) : (
						<FieldWrapper key={customID}>
							<FormElement
								size='full'
								title={displayNameLabel}
								id={customID}
								error={showErrorMessage}
								subtitle={description ?? ''}
								className={`${
									showErrorMessage ? 'input-error' : ''
								} ${
									showErrorMessage && isMobile ? 'mb-3' : ''
								}`}
							>
								<Dropdown
									key={index}
									size='full'
									handleChange={dropDownChangeHandler}
									iconSrc={ChevronDown}
									value={selectedValue}
									placeholder={strings.CPUD_DROPDOWN_HELP}
									typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
									isSearchable
									isError={showErrorMessage}
									tailwind={
										showErrorMessage
											? 'border-rhapsody'
											: ''
									}
									options={formattedValues}
									wrapperProps={{
										'data-qa-marker': getUserFieldQaMarker(
											displayNameLabel,
											UserFieldQAMarkerType.DROP_DOWN,
											guestIndex,
										),
									}}
								/>
							</FormElement>
						</FieldWrapper>
					)}
				</>
			);
		}

		const subText =
			!description && name === FIELD_NAME.NAME
				? strings.CPUD_NAME_HELPER_TEXT
				: description;

		return (
			<>
				{isMobile ? (
					<FloatingTextField
						title={displayNameLabel}
						subtitle={subText}
						error={showErrorMessage ?? null}
						icon={showErrorMessage && <ErrorIcon />}
						key={index}
						value={value}
					>
						<Input
							handleBlur={onBlur}
							id={customID}
							required
							unStyled
							data-qa-marker={getUserFieldQaMarker(
								displayNameLabel,
								UserFieldQAMarkerType.INPUT_BOX,
								guestIndex,
							)}
						/>
					</FloatingTextField>
				) : (
					<FieldWrapper>
						<FormElement
							size='full'
							title={displayNameLabel}
							error={showErrorMessage}
							subtitle={subText}
							tailwind={
								showErrorMessage && isMobile
									? 'mb-3 w-full'
									: ''
							}
						>
							<Input
								height={null}
								size='full'
								tailwind={
									showErrorMessage ? 'border-rhapsody' : ''
								}
								handleBlur={onBlur}
								id={customID}
								typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
								className={`${
									showErrorMessage ? 'input-error' : ''
								}`}
								data-qa-marker={getUserFieldQaMarker(
									displayNameLabel,
									UserFieldQAMarkerType.INPUT_BOX,
									guestIndex,
								)}
							/>
						</FormElement>
					</FieldWrapper>
				)}
			</>
		);
	};

	const getPrimaryGuestFields = (hasRemainingUserFields: boolean) => {
		const requiresMultipleGuestDetails = userFields.length > 1;
		const primaryGuestFields = userFields?.[0]?.map(
			(field: any, index: any) => getField(field, index, 0),
		);
		const hasPrimaryGuestFields = primaryGuestFields?.some(
			(field: any) => !!field,
		);

		if (!hasPrimaryGuestFields) {
			return null;
		}

		if (isMobile) {
			return (
				<FormFieldsLayout
					className={
						children && !hasRemainingUserFields
							? 'with-promo-code'
							: ''
					}
				>
					<Conditional if={requiresMultipleGuestDetails}>
						<HeadingSmall>{strings.PRIMARY_GUEST}</HeadingSmall>
					</Conditional>
					<UserFieldsLayout>{primaryGuestFields}</UserFieldsLayout>
					<Conditional if={!hasRemainingUserFields}>
						{children}
					</Conditional>
				</FormFieldsLayout>
			);
		}

		return (
			<>
				<Conditional if={requiresMultipleGuestDetails}>
					<GuestTitle $isMobile={isMobile}>
						{strings.PRIMARY_GUEST}
					</GuestTitle>
				</Conditional>
				<GuestFieldsContainer>
					{primaryGuestFields}
				</GuestFieldsContainer>
			</>
		);
	};

	const getRemainingGuestFields = () => {
		if (userFields?.length <= 1 || userFields?.[1]?.length <= 0)
			return null;
		const selectionState = getTourSelectionState(booking, tourId);

		if (!selectionState) return null;

		const { tourSelectionMap, tourGroupSize } = selectionState;
		const priceProfile = getTourPriceProfile(pricing, booking, tourId);
		const guestList = getGuestList({
			priceProfile,
			selectionMap: tourSelectionMap,
			groupSize: tourGroupSize,
			paxTypes,
		});

		return userFields?.slice(1)?.map((guest: any, guestIndex: any) => (
			<>
				{isMobile ? (
					<Conditional
						if={!!guestList[guestIndex + 1]}
						key={guestList[guestIndex + 1]}
					>
						<FormFieldsLayout
							key={guestList[guestIndex + 1]}
							className={
								guestIndex === userFields.length - 2
									? 'with-promo-code'
									: ''
							}
						>
							<HeadingSmall>
								{guestList[guestIndex + 1]}
							</HeadingSmall>
							<UserFieldsLayout>
								{guest.map((field: any, index: any) =>
									getField(field, index, guestIndex + 1),
								)}
							</UserFieldsLayout>
							<Conditional
								if={guestIndex === userFields.length - 2}
							>
								{children}
							</Conditional>
						</FormFieldsLayout>
					</Conditional>
				) : (
					<Conditional
						if={!!guestList[guestIndex + 1]}
						key={guestList[guestIndex + 1]}
					>
						<GuestTitle $isMobile={isMobile}>
							{guestList[guestIndex + 1]}
						</GuestTitle>
						<GuestFieldsContainer>
							{guest.map((field: any, index: any) =>
								getField(field, index, guestIndex + 1),
							)}
						</GuestFieldsContainer>
					</Conditional>
				)}
			</>
		));
	};

	const remainingGuestFields = getRemainingGuestFields();
	const primaryGuestFields = getPrimaryGuestFields(
		!!remainingGuestFields?.length,
	);

	if (!primaryGuestFields && !remainingGuestFields) {
		return null;
	}

	if (isMobile) {
		return (
			<>
				{primaryGuestFields}
				{remainingGuestFields}
			</>
		);
	}

	return (
		<CustomTourFieldsWrapper>
			{primaryGuestFields}
			{remainingGuestFields}
		</CustomTourFieldsWrapper>
	);
};

export default CustomTourFields;
