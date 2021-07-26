import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';
import {
	Dropdown,
	FormElement,
	getFontDetailsByLabel,
	Input,
} from '@headout/aer';
import { strings } from 'Constants/strings';
import ChevronDown from 'Static/svg/desktop/chevronDown.svg';
import {
	getGuestList,
	getTourSelectionState,
	getTourUserFields,
} from 'Utils/bookingUtils';
import { setTourUserDetails } from 'Actions/booking';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import Conditional from 'Components/common/conditional';
import { getBooking } from 'Utils/stateUtils';
import { FIELD_NAME } from 'Constants/constants';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const CustomTourFieldsWrapper = styled.div`
	@media (max-width: 768px) {
		margin-bottom: 8rem;
	}
`;

const FieldsContainer = styled.div`
	display: flex;
	flex-wrap: wrap;
`;

const FieldWrapper = styled.div`
	width: calc(50% - 1rem);
	max-width: 40rem;
	margin-right: 2rem;
	margin-top: 4rem;
	display: flex;
	flex-direction: column;
	justify-content: flex-end;

	&:nth-child(even) {
		margin-right: 0;
	}

	@media (max-width: 768px) {
		width: 100%;
		margin-right: 0;
	}
`;

const GuestTitle = styled.div`
	margin-top: 4rem;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
	color: ${colors.GREY['44']};

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		padding-bottom: 0.8rem;
		border-bottom: 1px solid ${colors.GREY.EB};
	}
`;

const CustomTourFieldsSection = ({
	booking,
	setUserDetails,
	tourId,
	forceValidate,
}) => {
	const userFields = getTourUserFields(booking, tourId);

	if (!userFields) return null;

	const getDisplayName = displayName => {
		const result = capitalizeFirstLetter(displayName);
		if (displayName === 'WEIGHT') {
			return `${result} in kgs`;
		}
		return result;
	};

	const handleBlur = ({ index, guestIndex, value }) => {
		const { id } = booking;
		const newUserFields = userFields
			.setIn([guestIndex, index, 'value'], value)
			.setIn([guestIndex, index, 'edited'], true);
		setUserDetails(id, tourId, newUserFields);
	};

	const getField = (field, index, guestIndex) => {
		const { displayName, dataType, name, required, value } = field;

		if (name !== FIELD_NAME.CUSTOM && guestIndex === 0) return null;

		let displayNameLabel = getDisplayName(displayName);
		let customID;
		if (displayNameLabel) {
			customID = `${displayNameLabel
				.replace(' ', '-')
				.toLowerCase()}-${guestIndex}`;
		}

		const checkErrorMessage = inputValue =>
			inputValue?.length < 1 &&
			required &&
			forceValidate &&
			`${displayName} is missing`;

		const onBlur = inputValue => {
			handleBlur({
				index,
				guestIndex,
				value: inputValue,
				edited: true,
			});
		};

		const showErrorMessage = checkErrorMessage(value);

		if (dataType === 'ENUM') {
			const values = field.get('tourUserCustomFieldEnumValues');
			let selectedIndex = null;

			const formattedValues = values
				.map(valueObject => {
					const rawValue = valueObject.toJS();
					rawValue.label = rawValue.value;
					return rawValue;
				})
				.toJS();

			for (let i = 0; i < formattedValues.length; i++) {
				if (formattedValues[i].value === value) {
					selectedIndex = i;
					break;
				}
			}

			const dropDownChangeHandler = optionObject => {
				const selectedValue = optionObject.value;
				handleBlur({
					index,
					guestIndex,
					value: selectedValue,
				});
			};

			return (
				<FieldWrapper key={customID}>
					<FormElement
						size='full'
						title={displayNameLabel}
						id={customID}
						error={showErrorMessage}
					>
						<Dropdown
							key={index}
							size='full'
							handleChange={dropDownChangeHandler}
							iconSrc={ChevronDown}
							value={
								(selectedIndex >= 0
									? formattedValues[selectedIndex]
									: null) ??
								value ??
								null
							}
							placeholder={strings.CPUD_DROPDOWN_HELP}
							typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
							isSearchable
							isError={showErrorMessage}
							tailwind={showErrorMessage ? 'border-rhapsody' : ''}
							options={formattedValues}
						/>
					</FormElement>
				</FieldWrapper>
			);
		}

		return (
			<FieldWrapper>
				<FormElement
					size='full'
					title={displayNameLabel}
					error={showErrorMessage}
				>
					<Input
						height={null}
						size='full'
						tailwind={showErrorMessage ? 'border-rhapsody' : ''}
						handleBlur={onBlur}
						id={customID}
						typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
					/>
				</FormElement>
			</FieldWrapper>
		);
	};

	const getPrimaryGuestFields = () => {
		const requiresMultipleGuestDetails = userFields.size > 1;
		const primaryGuestFields = userFields
			?.get(0)
			?.map((field, index) => getField(field, index, 0));
		const hasPrimaryGuestFields = primaryGuestFields?.some(
			field => !!field,
		);

		return (
			<>
				<Conditional
					if={hasPrimaryGuestFields && requiresMultipleGuestDetails}
				>
					<GuestTitle>{strings.PRIMARY_GUEST}</GuestTitle>
				</Conditional>
				<FieldsContainer>{primaryGuestFields}</FieldsContainer>
			</>
		);
	};

	const getRemainingGuestFields = () => {
		if (userFields?.size <= 1 || userFields?.get(1)?.size <= 0) return null;
		const selectionState = getTourSelectionState(booking, tourId);

		if (!selectionState) return null;

		const { tourSelectionMap, tourGroupSize } = selectionState;
		const guestList = getGuestList({
			selectionMap: tourSelectionMap,
			groupSize: tourGroupSize,
		});

		return userFields?.slice(1)?.map((guest, guestIndex) => (
			<>
				<GuestTitle>
					{guestList[guestIndex + 1] ||
						strings.formatString(
							strings.GUEST_NUMBER,
							guestIndex + 2,
						)}
				</GuestTitle>
				<FieldsContainer>
					{guest.map((field, index) =>
						getField(field, index, guestIndex + 1),
					)}
				</FieldsContainer>
			</>
		));
	};

	return (
		<CustomTourFieldsWrapper>
			{getPrimaryGuestFields()}
			{getRemainingGuestFields()}
		</CustomTourFieldsWrapper>
	);
};

const mapStateToProps = (state, ownProps) => ({
	booking: getBooking(state, ownProps.id),
});

const mapDispatchToProps = {
	setUserDetails: setTourUserDetails,
};

const CustomTourFields = connect(
	mapStateToProps,
	mapDispatchToProps,
)(CustomTourFieldsSection);

export default CustomTourFields;
