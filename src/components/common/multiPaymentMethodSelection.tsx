import React, { useEffect } from 'react';
import styled from 'styled-components';

import Text from '@headout/aer/src/atoms/TextBlock';
import Container from '@headout/aer/src/layout/Container';
import ContainerItem from '@headout/aer/src/layout/ContainerItem';

import Conditional from 'Components/common/conditional';
import SelectionDropdown from 'Components/common/selectionDropdown';

import {
	RadioButtonSelected,
	RadioButtonUnselected,
} from 'Assets/svg/bookingPage';

import {
	trackCheckoutDropdownClicked,
	trackPaymentFieldAdded,
} from 'Utils/analytics';
import { onEnterKeyPress } from 'Utils/gen';
import {
	getCustomPaymentFieldLabel,
	getPaymentMethodDisplayName,
	getPaymentOptions,
} from 'Utils/paymentUtils';
import PlatformUtils from 'Utils/platformUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	DROPDOWN_TYPES,
	PAYMENT_METHOD,
	PAYMENT_METHODS_CONTAINER_ID,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledPaymentMethodCard = styled.div<{
	isLastCard?: boolean;
	isSelected?: boolean;
}>`
	cursor: pointer;
	text-align: left;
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
		scroll-margin: 14rem; // 5.6 (header) + 1.4 padding of floating selection detail strip + 7rem (height of floating selection detail strip)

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

type Props = {
	selectedPaymentMethod?: string;
	supportedPaymentMethods?: any[];
	onChange: (...args: any[]) => any;
	setFieldValue?: (...args: any[]) => any;
	customFieldValues?: any;
	forceValidate?: boolean;
	renderCardDetails?: (...args: any[]) => any;
	trackPaymentDetailsAdded: (args: any) => void;
};

const MultiPaymentMethodSelection = ({
	selectedPaymentMethod,
	supportedPaymentMethods,
	onChange,
	setFieldValue,
	customFieldValues,
	forceValidate,
	trackPaymentDetailsAdded,
	renderCardDetails,
}: Props) => {
	const availablePaymentMethods = getPaymentOptions(supportedPaymentMethods);
	const hasOnlySinglePaymentMethod = availablePaymentMethods?.length === 1;
	const firstPaymentMethod = availablePaymentMethods?.[0].value;
	const customFields = supportedPaymentMethods?.find(
		({ paymentMethod }: any) => paymentMethod === selectedPaymentMethod,
	)?.customFields;

	useEffect(() => {
		if (hasOnlySinglePaymentMethod && !selectedPaymentMethod) {
			onChange(firstPaymentMethod);
		}
	}, [
		firstPaymentMethod,
		hasOnlySinglePaymentMethod,
		onChange,
		selectedPaymentMethod,
	]);

	useEffect(() => {
		const jsCustomFields = customFields;
		const jsCustomFieldValues = customFieldValues;
		const areAllFieldsSet =
			jsCustomFields?.length > 0 &&
			jsCustomFields?.every(
				({ id }: any) =>
					// @ts-expect-error
					jsCustomFieldValues?.[selectedPaymentMethod]?.[id],
			);
		if (areAllFieldsSet)
			trackPaymentDetailsAdded({ paymentMethod: selectedPaymentMethod });
	}, [
		customFieldValues,
		customFields,
		selectedPaymentMethod,
		trackPaymentDetailsAdded,
	]);

	// @ts-expect-error TS(7034): Variable 'customFieldsSection' implicitly has type... Remove this comment to see the full error message
	let customFieldsSection;
	if (customFields?.length > 0) {
		// @ts-expect-error TS(7031): Binding element 'label' implicitly has an 'any' ty... Remove this comment to see the full error message
		customFieldsSection = customFields?.map(({ label, id, options }) => {
			const onFieldValueChange = (value: any) => {
				trackPaymentFieldAdded({
					fieldName: label,
					paymentType: selectedPaymentMethod,
				});
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				setFieldValue(selectedPaymentMethod, id, value);
			};
			const selectedFieldValue =
				// @ts-expect-error TS(2538): Type 'undefined' cannot be used as an index type.
				customFieldValues?.[selectedPaymentMethod]?.[id] || '';

			return (
				<Container
					direction='col'
					className='custom-field-wrapper text-left'
					key={id}
					aria-label={label}
				>
					<Text
						as='label'
						id='label-selection-dropdown'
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
								// @ts-expect-error TS(2345): Argument of type '{ [x: string]: string | number |... Remove this comment to see the full error message
								trackCheckoutDropdownClicked({
									dropdownType: DROPDOWN_TYPES.PAYMENT_FIELD,
									[ANALYTICS_PROPERTIES.NO_OF_PAYMENT_OPTIONS]:
										supportedPaymentMethods?.length,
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

	const onPaymentMethodSelected = (
		e: React.MouseEvent<HTMLDivElement, MouseEvent>,
		index: number,
		paymentMethod: any,
	) => {
		onChange(paymentMethod);

		// Handle collapsing of card fields when user selects a different payment method
		const isPaymentMethodAfterCard =
			availablePaymentMethods?.findIndex(
				(method: any) => method?.value === PAYMENT_METHOD.CARD,
			) < index;

		if (
			isPaymentMethodAfterCard &&
			!PlatformUtils.isDesktop() &&
			selectedPaymentMethod === PAYMENT_METHOD.CARD
		) {
			e.currentTarget?.scrollIntoView({
				behavior: 'smooth',
				block: 'end',
			});
		} else {
			e.currentTarget?.scrollIntoView({
				behavior: 'smooth',
				block: 'start',
			});
		}
	};

	return (
		<StyledPaymentMethodsWrapper id={PAYMENT_METHODS_CONTAINER_ID}>
			<Text
				as='h2'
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
					(
						{ Icon, value: paymentMethod, subtext }: any,
						index: number,
					) => {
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
								onClick={(
									e: React.MouseEvent<
										HTMLDivElement,
										MouseEvent
									>,
								) =>
									onPaymentMethodSelected(
										e,
										index,
										paymentMethod,
									)
								}
								tabIndex={0}
								onKeyDown={e =>
									onEnterKeyPress(
										e,
										onPaymentMethodSelected,
										index,
										paymentMethod,
									)
								}
							>
								<div
									className='card-content radio-button'
									role='radio'
									aria-checked={isSelected}
									id={`radio-button-${paymentMethod}`}
								>
									<div className='radio-button'>
										{isSelected ? (
											<RadioButtonSelected
												aria-label={`selected - ${paymentMethod}`}
											/>
										) : (
											<RadioButtonUnselected
												aria-label={`unselected - ${paymentMethod}`}
											/>
										)}
									</div>
									<div className='text-content'>
										<Text
											as='label'
											for={`radio-button-${paymentMethod}`}
											color={colors.GREY_DS.G2}
											typeSetLabel={
												TYPE_LABELS.HEADING_SMALL
											}
											className='block display-name'
										>
											{getPaymentMethodDisplayName(
												supportedPaymentMethods,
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
												{/* @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message */}
												{renderCardDetails()}
											</div>
										</Conditional>
										{/* @ts-expect-error TS(7005): Variable 'customFieldsSection' implicitly has an '... Remove this comment to see the full error message */}
										<Conditional if={customFieldsSection}>
											{/* @ts-expect-error TS(7005): Variable 'customFieldsSection' implicitly has an '... Remove this comment to see the full error message */}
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

export default MultiPaymentMethodSelection;
