import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { Container, ContainerItem, TextBlock as Text } from '@headout/aer';

// Utils
import {
	trackCheckoutDropdownClicked,
	trackPaymentFieldAdded,
} from 'Utils/analytics';
import {
	getCustomPaymentFieldLabel,
	getPaymentMethodDisplayName,
	getPaymentOptions,
} from 'Utils/paymentUtils';

// Constants
import { strings } from 'Constants/strings';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import { DROPDOWN_TYPES, PAYMENT_METHOD } from 'Constants/constants';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	RadioButtonSelected,
	RadioButtonUnselected,
} from 'Assets/svg/bookingPage';

// Components
import SelectionDropdown from 'Components/common/selectionDropdown';
import Conditional from 'Components/common/conditional';

const StyledPaymentMethodCard = styled.div`
	cursor: pointer;

	svg {
		height: 20px;
		max-height: 2.5em;
		align-self: center;
		display: inline;
	}
	.card-content {
		align-content: center;
		width: auto;
		display: flex;
		flex-direction: row;
		padding-top: 4rem;

		.radio-button {
			margin-right: 2rem;
			margin-top: 2px;
		}
		.text-content {
			flex-grow: 1;
			${({ isLastCard, isSelected }) =>
				isLastCard || isSelected
					? ''
					: `
					padding-bottom: 3rem;
					border-bottom: 1px solid ${colors.GREY_DS.G6};
				`};

			.display-name {
				display: flex !important;
				svg {
					margin-left: 1rem;
				}
			}
			.subtext {
				margin-top: 1rem;
			}
		}
	}

	.custom-fields {
		margin-left: 4rem;
		${({ isLastCard }) =>
			isLastCard
				? ''
				: `
					padding-bottom: 3rem;
					border-bottom: 1px solid ${colors.GREY_DS.G6};
				`};

		.custom-field-wrapper {
			width: 50%;
			margin-top: 4rem;
		}
	}

	@media (max-width: 768px) {
		.card-content {
			padding-top: 3.2rem;

			.radio-button {
				margin-right: 1.2rem;
			}
			.text-content {
				${({ isLastCard, isSelected }) =>
					isLastCard || isSelected
						? ''
						: `
					padding-bottom: 2.4rem;
					border-bottom: 1px solid ${colors.GREY_DS.G6};
				`};

				.display-name {
					svg {
						margin-left: 0.8rem;
					}
				}
				.subtext {
					margin-top: 0.8rem;
				}
			}
		}
		.custom-fields {
			margin-left: 3.2rem;
			${({ isLastCard }) =>
				isLastCard
					? ''
					: `
					padding-bottom: 2.4rem;
					border-bottom: 1px solid ${colors.GREY_DS.G6};
				`};
			.custom-field-wrapper {
				width: 100%;
				margin-top: 2.4rem;
			}
			.card-fields {
				margin-top: -0.8rem;
			}
		}
	}
`;
const StyledPaymentMethodsCardsWrapper = styled.div`
	display: flex;
	flex-direction: column;
	margin-top: 0.375rem;

	@media (max-width: 768px) {
		margin-top: 0.3rem;
	}
`;
const StyledPaymentMethodsWrapper = styled.div`
	margin-top: 8rem;

	.number-of-methods {
		margin-top: 0.5rem;
		font-weight: 300;
		line-height: 2rem;
	}

	@media (max-width: 768px) {
		margin-top: 3.2rem;

		.number-of-methods {
			margin-top: 0.4rem;
		}
	}
`;

const MultiPaymentMethodSelection = ({
	selectedPaymentMethod,
	paymentMethodsInfo,
	onChange,
	setFieldValue,
	customFieldValues,
	forceValidate,
	trackPaymentDetailsAdded,
	renderCardDetails,
}) => {
	const availablePaymentMethods = getPaymentOptions(paymentMethodsInfo);
	const hasOnlySinglePaymentMethod = availablePaymentMethods?.length === 1;
	if (hasOnlySinglePaymentMethod && selectedPaymentMethod == null) {
		selectedPaymentMethod = availablePaymentMethods[0].value;
	}

	const customFields = paymentMethodsInfo?.find(
		({ paymentMethod }) => paymentMethod === selectedPaymentMethod,
	)?.customFields;
	React.useEffect(() => {
		const jsCustomFields = customFields;
		const jsCustomFieldValues = customFieldValues;
		const areAllFieldsSet =
			jsCustomFields?.length > 0 &&
			jsCustomFields?.every(
				({ id }) => jsCustomFieldValues?.[selectedPaymentMethod]?.[id],
			);
		if (areAllFieldsSet)
			trackPaymentDetailsAdded({ paymentMethod: selectedPaymentMethod });
	}, [
		customFieldValues,
		customFields,
		selectedPaymentMethod,
		trackPaymentDetailsAdded,
	]);

	let customFieldsSection;
	if (customFields?.length > 0) {
		customFieldsSection = customFields?.map(({ label, id, options }) => {
			const onFieldValueChange = value => {
				trackPaymentFieldAdded({
					fieldName: label,
					paymentType: selectedPaymentMethod,
				});
				setFieldValue(selectedPaymentMethod, id, value);
			};
			const selectedFieldValue =
				customFieldValues?.[selectedPaymentMethod]?.[id] || '';
			return (
				<Container
					direction='col'
					className='custom-field-wrapper'
					key={id}
				>
					<Text
						tailwind='block'
						color={colors.GREY_DS.G2}
						typeSetLabel={TYPE_LABELS.UI_LABEL_LARGE_HEAVY}
					>
						{label}
					</Text>
					<ContainerItem tailwind='relative mt-1'>
						<SelectionDropdown
							className='payment-custom-field'
							selectedValue={selectedFieldValue}
							selectedLabel={getCustomPaymentFieldLabel(
								options,
								selectedFieldValue,
							)}
							onChange={onFieldValueChange}
							options={options}
							forceValidate={forceValidate}
							onDropdownOpen={() => {
								trackCheckoutDropdownClicked({
									dropdownType: DROPDOWN_TYPES.PAYMENT_FIELD,
									[ANALYTICS_PROPERTIES.NO_OF_PAYMENT_OPTIONS]:
										paymentMethodsInfo?.length,
									[ANALYTICS_PROPERTIES.PAYMENT_TYPE]:
										selectedPaymentMethod,
								});
							}}
						/>
					</ContainerItem>
				</Container>
			);
		});
	}

	const onPaymentMethodSelected = (index, paymentMethod) => {
		onChange(paymentMethod);
	};
	return (
		<StyledPaymentMethodsWrapper>
			<Text
				color={colors.GREY_DS.G2}
				typeSetLabel={TYPE_LABELS.HEADING_LARGE}
				className='block'
			>
				{hasOnlySinglePaymentMethod
					? strings.CHECKOUT_PAGE.PAY_WITH_CARD
					: strings.CHECKOUT_PAGE.SELECT_PAYMENT_OPTION}
			</Text>
			<Conditional if={!hasOnlySinglePaymentMethod}>
				<Text
					color={colors.GREY_DS.G2}
					typeSetLabel={TYPE_LABELS.UI_LABEL_REGULAR}
					className='block number-of-methods'
				>
					{strings.formatString(
						strings.NUMBER_OF_PAYMENT_METHODS,
						availablePaymentMethods?.length ?? 0,
					)}
				</Text>
			</Conditional>

			<StyledPaymentMethodsCardsWrapper>
				{availablePaymentMethods?.map(
					({ Icon, value: paymentMethod, subtext }, index) => {
						const isSelected =
							paymentMethod === selectedPaymentMethod;
						return (
							<StyledPaymentMethodCard
								key={paymentMethod}
								isLastCard={
									availablePaymentMethods?.length ===
									index + 1
								}
								isSelected={isSelected}
								onClick={() =>
									onPaymentMethodSelected(
										index,
										paymentMethod,
									)
								}
							>
								<div className='card-content'>
									<div className='radio-button'>
										{isSelected ? (
											<RadioButtonSelected />
										) : (
											<RadioButtonUnselected />
										)}
									</div>
									<div className='text-content'>
										<Text
											color={colors.GREY_DS.G2}
											typeSetLabel={
												TYPE_LABELS.HEADING_SMALL
											}
											className='block display-name'
										>
											{getPaymentMethodDisplayName(
												paymentMethodsInfo,
												paymentMethod,
											)}
											<Icon className='icon' />
										</Text>
										<Text
											color={colors.GREY_DS.G2}
											typeSetLabel={
												TYPE_LABELS.UI_LABEL_REGULAR
											}
											className='block subtext'
										>
											{subtext}
										</Text>
									</div>
								</div>
								<Conditional if={isSelected}>
									<div className='custom-fields'>
										<Conditional
											if={
												selectedPaymentMethod ===
												PAYMENT_METHOD.CARD
											}
										>
											<div className='card-fields'>
												{renderCardDetails()}
											</div>
										</Conditional>
										<Conditional if={customFieldsSection}>
											{customFieldsSection}
										</Conditional>
									</div>
								</Conditional>
							</StyledPaymentMethodCard>
						);
					},
				)}
			</StyledPaymentMethodsCardsWrapper>
		</StyledPaymentMethodsWrapper>
	);
};

MultiPaymentMethodSelection.propTypes = {
	selectedPaymentMethod: PropTypes.string,
	paymentMethodsInfo: PropTypes.array,
	onChange: PropTypes.func,
	setFieldValue: PropTypes.func,
	customFieldValues: PropTypes.object,
	forceValidate: PropTypes.bool,
	renderCardDetails: PropTypes.func,
};

export default MultiPaymentMethodSelection;
