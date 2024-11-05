import React, { useEffect } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Dropdown from '@headout/aer/src/atoms/Dropdown';
import Text from '@headout/aer/src/atoms/TextBlock';
import Container from '@headout/aer/src/layout/Container';
import ContainerItem from '@headout/aer/src/layout/ContainerItem';

import { FloatingDropdown } from 'Containers/common/fields/floatingDropdown';

import Conditional from 'Components/common/conditional';
import SelectionDropdown from 'Components/common/selectionDropdown';
import { MultiPaymentMethodSelection as MobileMultiPaymentMethodSelection } from 'Components/mobile/multiPaymentMethodSelection';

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
	getPaymentMethodInfo,
	getPaymentOptions,
} from 'Utils/paymentUtils';
import PlatformUtils from 'Utils/platformUtils';
import { formatErrorMessage } from 'Utils/validationUtils';

import { ANALYTICS_PROPERTIES, TRIGGERED_BY } from 'Constants/analytics';
import {
	DROPDOWN_TYPES,
	PAYMENT_METHOD,
	PAYMENT_METHODS_CONTAINER_ID,
	TPaymentMethod,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledPaymentMethodCard = styled.div<{
	isLastCard?: boolean;
	isSelected?: boolean;
	$hasOnlySinglePaymentMethod?: boolean;
}>`
	cursor: pointer;
	text-align: left;
	svg {
		height: 20px;
		max-height: 1.5625rem;
		align-self: center;
		display: inline;
	}
	.card-content {
		align-content: center;
		width: auto;
		display: flex;
		flex-direction: row;
		padding-top: 2.5rem;

		.radio-button {
			margin-right: 1.25rem;
			margin-top: 2px;
		}
		.text-content {
			flex-grow: 1;
			${({ isLastCard, isSelected }) =>
				isLastCard || isSelected
					? ''
					: `
                    padding-bottom: 1.875rem;
                    border-bottom: 1px solid ${colors.GREY_DS.G6};
				`};

			.display-name {
				display: flex !important;
				svg {
					margin-left: 0.625rem;
				}
			}
			.subtext {
				margin-top: 0.625rem;
			}
		}
	}

	.custom-fields {
		${({ $hasOnlySinglePaymentMethod }) =>
			$hasOnlySinglePaymentMethod ? '' : 'margin-left: 2.5rem;'};
		${({ isLastCard }) =>
			isLastCard
				? ''
				: `
                    padding-bottom: 1.875rem;
                    border-bottom: 1px solid ${colors.GREY_DS.G6};
				`};

		.custom-field-wrapper {
			width: 50%;
			margin-top: 2.5rem;
		}
	}

	@media (max-width: 768px) {
		scroll-margin: 8.75rem; // 5.6 (header) + 1.4 padding of floating selection detail strip + 4.375rem (height of floating selection detail strip)

		.card-content {
			padding-top: 2rem;

			.radio-button {
				margin-right: 0.75rem;
			}
			.text-content {
				${({ isLastCard, isSelected }) =>
					isLastCard || isSelected
						? ''
						: `
                    padding-bottom: 1.5rem;
                    border-bottom: 1px solid ${colors.GREY_DS.G6};
				`};

				.display-name {
					svg {
						margin-left: 0.5rem;
					}
				}
				.subtext {
					margin-top: 0.5rem;
				}
			}
		}
		.custom-fields {
			${({ $hasOnlySinglePaymentMethod }) =>
				$hasOnlySinglePaymentMethod ? '' : 'margin-left: 2.5rem;'};
			${({ isLastCard }) =>
				isLastCard
					? ''
					: `
                    padding-bottom: 1.5rem;
                    border-bottom: 1px solid ${colors.GREY_DS.G6};
				`};
			.custom-field-wrapper {
				width: 100%;
				margin-top: 1.5rem;
			}
			.card-fields {
				margin-top: -0.5rem;
			}
		}
	}
`;

const StyledPaymentMethodsCardsWrapper = styled.div`
	display: flex;
	flex-direction: column;
	margin-top: 0.2344rem;

	@media (max-width: 768px) {
		margin-top: 0.1875rem;
	}
`;

const StyledPaymentMethodsWrapper = styled.div`
	margin-top: 5rem;

	.number-of-methods {
		margin-top: 0.3125rem;
		font-weight: 300;
		line-height: 1.25rem;
	}

	@media (max-width: 768px) {
		margin-top: 2rem;

		.number-of-methods {
			margin-top: 0.25rem;
		}
	}
`;

type Props = {
	selectedPaymentMethod?: TPaymentMethod;
	supportedPaymentMethods?: any[];
	onChange: (...args: any[]) => any;
	setFieldValue?: (...args: any[]) => any;
	customFieldValues?: any;
	forceValidate?: boolean;
	renderCardDetails?: (...args: any[]) => any;
	trackPaymentDetailsAdded: (args: any) => void;
	isMobile?: boolean;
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
	isMobile,
}: Props) => {
	const availablePaymentMethods = getPaymentOptions(supportedPaymentMethods);
	const paymentMethodInfo = getPaymentMethodInfo({
		supportedPaymentMethods,
		paymentMethod: selectedPaymentMethod ?? null,
	});

	const hasOnlySinglePaymentMethod = availablePaymentMethods?.length === 1;
	const firstPaymentMethod = availablePaymentMethods?.[0].value;
	const customFields = supportedPaymentMethods?.find(
		({ paymentMethod }: any) => paymentMethod === selectedPaymentMethod,
	)?.customFields;

	useEffect(() => {
		if (hasOnlySinglePaymentMethod && !selectedPaymentMethod) {
			onChange(firstPaymentMethod, TRIGGERED_BY.AUTOMATIC);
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

	let customFieldsSection: any;
	if (customFields?.length > 0) {
		customFieldsSection = customFields?.map(
			({ label, id, options }: any) => {
				const onFieldValueChange = (value: any) => {
					trackPaymentFieldAdded({
						fieldName: label,
						paymentType: selectedPaymentMethod,
						paymentGateway: paymentMethodInfo?.paymentGateway,
						paymentGatewayType:
							paymentMethodInfo?.paymentGatewayType,
					});
					setFieldValue?.(selectedPaymentMethod, id, value);
				};
				const selectedFieldValue =
					// @ts-expect-error TS(2538): Type 'undefined' cannot be used as an index type.
					customFieldValues?.[selectedPaymentMethod]?.[id] || '';

				const onFocus = () => {
					trackCheckoutDropdownClicked({
						dropdownType: DROPDOWN_TYPES.PAYMENT_FIELD,
						[ANALYTICS_PROPERTIES.NO_OF_PAYMENT_OPTIONS]:
							supportedPaymentMethods?.length,
						[ANALYTICS_PROPERTIES.PAYMENT_TYPE]:
							selectedPaymentMethod,
					});
				};

				if (isMobile) {
					const showError = forceValidate && !selectedFieldValue;
					const onChange = (selectedOption: any) => {
						onFieldValueChange(selectedOption.value);
					};

					const selectedValue =
						options?.find(
							({ value }: any) => selectedFieldValue === value,
						) ?? null;

					return (
						<FloatingDropdown
							key={id}
							aria-label={label}
							title={label}
							onFocusCallback={onFocus}
							error={
								showError &&
								formatErrorMessage(strings.PLEASE_SELECT)
							}
							optionSelected={!!selectedValue}
							hasSmallerDropdownMenu
						>
							{({ onFocus, onBlur, chevronStroke }) => (
								<Dropdown
									key={id}
									handleChange={onChange}
									value={selectedValue}
									options={options}
									onFocus={onFocus}
									onBlur={onBlur}
									noOptionsText={
										strings.MWEB_CHECKOUT_PAGE
											.UNAVAILABLE_OPTION
									}
									chevronStroke={chevronStroke}
									unStyled
								/>
							)}
						</FloatingDropdown>
					);
				}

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
								onDropdownOpen={onFocus}
							/>
						</ContainerItem>
					</Container>
				);
			},
		);
	}

	const onPaymentMethodSelected = (
		e: React.MouseEvent<HTMLDivElement, MouseEvent>,
		index: number,
		paymentMethod: any,
	) => {
		if (selectedPaymentMethod !== paymentMethod) {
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
		}
	};

	if (isMobile) {
		return (
			<MobileMultiPaymentMethodSelection
				availablePaymentMethods={availablePaymentMethods}
				selectedPaymentMethod={selectedPaymentMethod}
				onPaymentMethodSelected={onPaymentMethodSelected}
				customFieldsSection={customFieldsSection}
				renderCardDetails={renderCardDetails}
				supportedPaymentMethods={supportedPaymentMethods}
			/>
		);
	}

	return (
		<StyledPaymentMethodsWrapper id={PAYMENT_METHODS_CONTAINER_ID}>
			<Text
				as='h2'
				color={colors.GREY_DS.G2}
				typeSetLabel={TYPE_LABELS.HEADING_LARGE}
				className='block'
			>
				{hasOnlySinglePaymentMethod
					? strings.MWEB_CHECKOUT_PAGE.PAY_WITH_CARD_TYPE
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
								$hasOnlySinglePaymentMethod={
									hasOnlySinglePaymentMethod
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
								<Conditional if={!hasOnlySinglePaymentMethod}>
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
								</Conditional>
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

export default MultiPaymentMethodSelection;
