import type { ReactNode } from 'react';
import React, { useEffect } from 'react';
import type { ReactElement } from 'react-markdown/lib/react-markdown';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Dropdown from '@headout/aer/src/atoms/Dropdown';
import Text from '@headout/aer/src/atoms/TextBlock';
import Container from '@headout/aer/src/layout/Container';
import ContainerItem from '@headout/aer/src/layout/ContainerItem';
import { Icon } from '@headout/eevee';
import Affirm from '@headout/onix/web/ui/payment/Affirm';
import ApplePay from '@headout/onix/web/ui/payment/ApplePay';
import GPay from '@headout/onix/web/ui/payment/GPay';
import IDeal from '@headout/onix/web/ui/payment/IDeal';
import CreditCard from '@headout/onix/web/ui/stroke/CreditCard';

import { FloatingDropdown } from 'Containers/common/fields/floatingDropdown';

import Conditional from 'Components/common/conditional';
import SelectionDropdown from 'Components/common/selectionDropdown';
import MobileMultiPaymentMethodSelection from 'Components/mobile/multiPaymentMethodSelection';

import { FPXSvg } from 'Assets/svg/payment/FPX';
import { PayPalSvg } from 'Assets/svg/payment/PayPalSvg';

import {
	trackCheckoutDropdownClicked,
	trackEvent,
	trackPaymentFieldAdded,
} from 'Utils/analytics';
import { onEnterKeyPress } from 'Utils/gen';
import type { TSupportedPaymentMethods } from 'Utils/mappedProps';
import {
	getCustomPaymentFieldLabel,
	getPaymentMethodDisplayName,
	getPaymentMethodInfo,
} from 'Utils/paymentUtils';
import PlatformUtils from 'Utils/platformUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import { formatErrorMessage } from 'Utils/validationUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	SELECTED_PAYMENT_TIME_OPTIONS,
	TRIGGERED_BY,
} from 'Constants/analytics';
import type { TPaymentMethod } from 'Constants/constants';
import {
	DROPDOWN_TYPES,
	PAYMENT_METHOD,
	PAYMENT_METHODS_CONTAINER_ID,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import {
	AffirmDisabledMessage,
	affirmStatus,
	trackAffirmPaymentStatusEventProps,
} from './affirmPromotionalMessages';
import { RadioButton } from './radioButton';

const StyledPaymentMethodCard = styled.div<{
	isLastCard?: boolean;
	isSelected?: boolean;
	$hasOnlySinglePaymentMethod?: boolean;
	$decreaseOpacity?: boolean;
}>`
	cursor: pointer;
	text-align: left;
	${({ $decreaseOpacity }) => $decreaseOpacity && 'opacity: 0.6'};
	svg {
		align-self: center;
		display: inline;
	}
	.card-content {
		align-content: center;
		width: auto;
		display: flex;
		flex-direction: row;
		padding-top: 2rem;

		.radio-button {
			margin-right: 1.25rem;
			margin-top: 2px;
			svg {
				height: 24px;
				max-height: 1.5625rem;
			}
		}
		.text-content {
			flex-grow: 1;
			display: flex;
			flex-direction: column;
			gap: 8px;
			${({ isLastCard, isSelected }) =>
				isLastCard || isSelected
					? ''
					: `
                    padding-bottom: 32px;
                    border-bottom: 1px solid ${colors.GREY_DS.G6};
				`};

			.display-name {
				display: flex !important;
				svg {
					margin-left: 0.625rem;
				}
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
				display: flex;
				flex-direction: column;
				gap: 8px;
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
	margin-top: 6.25rem;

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
	renderAffirmPromotionalMessage: ({
		isMobile,
	}: {
		isMobile?: boolean;
	}) => ReactNode;
	checkoutAmount?: number;
	isReserveNowPayLaterSelected?: boolean;
};

const PAYMENT_METHOD_ICONS = {
	[PAYMENT_METHOD.CARD]: <Icon svg={CreditCard} height={24} width={24} />,
	[PAYMENT_METHOD.APPLE_PAY]: <Icon svg={ApplePay} height={20} width={20} />,
	[PAYMENT_METHOD.GOOGLE_PAY]: <Icon svg={GPay} height={24} width={24} />,
	[PAYMENT_METHOD.PAYPAL]: <Icon svg={PayPalSvg} height={24} width={24} />,
	[PAYMENT_METHOD.IDEAL]: <Icon svg={IDeal} width={24} />,
	[PAYMENT_METHOD.FPX_ONLINE_BANKING]: (
		<Icon svg={FPXSvg} height={24} width={24} />
	),
	[PAYMENT_METHOD.AFFIRM]: <Icon svg={Affirm} width={20} />,
};

type TPaymentMethodIcon =
	(typeof PAYMENT_METHOD_ICONS)[keyof typeof PAYMENT_METHOD_ICONS];

const getPaymentOptions = (supportedPaymentMethods: any) =>
	supportedPaymentMethods?.map(
		({
			paymentMethod,
			displayName,
			subtext,
		}: {
			paymentMethod: TPaymentMethod;
			displayName: string;
			subtext: string;
		}) => ({
			value: paymentMethod,
			label:
				strings.PAYMENT_METHOD[paymentMethod] ||
				displayName ||
				capitalizeFirstLetter(
					String(paymentMethod).split('_').join(' '),
				),
			Icon: PAYMENT_METHOD_ICONS[paymentMethod],
			subtext,
		}),
	);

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
	renderAffirmPromotionalMessage: renderAffirmPromotionalMessage,
	checkoutAmount,
	isReserveNowPayLaterSelected,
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

	const {
		isAffirmPaymentMethodAvailable,
		isAmountLessThenMinEligibilityAmount,
	} = affirmStatus({
		supportedPaymentMethods,
		checkoutAmount,
	});

	useEffect(() => {
		if (isAffirmPaymentMethodAvailable) {
			trackEvent({
				eventName:
					ANALYTICS_EVENTS.AFFIRM
						.AFFIRM_PAYMENT_METHOD_STATUS_TOGGLED,
				...trackAffirmPaymentStatusEventProps({
					supportedPaymentMethods,
					checkoutAmount,
				}),
			});
		}
	}, [isAffirmPaymentMethodAvailable, isAmountLessThenMinEligibilityAmount]);

	useEffect(() => {
		if (
			(hasOnlySinglePaymentMethod && !selectedPaymentMethod) ||
			(isReserveNowPayLaterSelected &&
				selectedPaymentMethod !== PAYMENT_METHOD.CARD)
		) {
			onChange(
				isReserveNowPayLaterSelected
					? PAYMENT_METHOD.CARD
					: firstPaymentMethod,
				TRIGGERED_BY.AUTOMATIC,
			);
		}
	}, [
		firstPaymentMethod,
		hasOnlySinglePaymentMethod,
		onChange,
		selectedPaymentMethod,
		isReserveNowPayLaterSelected,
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

	/**
	 * This block handles customFields from the supportedPaymentMethods from /api/v3/payment-gateway API.
	 * Currently, only FPX payment method has customFields.
	 */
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
						selectedPaymentTime: isReserveNowPayLaterSelected
							? SELECTED_PAYMENT_TIME_OPTIONS.RNPL
							: SELECTED_PAYMENT_TIME_OPTIONS.PAY_NOW,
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
		disableClick?: boolean,
	) => {
		if (disableClick) return; // Disable click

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

	const modifiedPaymentMethods = modifyPaymentMethodsParams({
		availablePaymentMethods,
		supportedPaymentMethods,
		checkoutAmount,
		renderAffirmPromotionalMessage,
	});

	const { metadata } =
		getPaymentMethodInfo({
			supportedPaymentMethods,
			paymentMethod: PAYMENT_METHOD.AFFIRM,
		}) ?? {};
	const { parameters } = metadata ?? {};
	const { minimumEligibleAmountUSD } = JSON.parse(parameters ?? '{}');

	if (isMobile) {
		return (
			<MobileMultiPaymentMethodSelection
				availablePaymentMethods={modifiedPaymentMethods}
				selectedPaymentMethod={selectedPaymentMethod}
				onPaymentMethodSelected={onPaymentMethodSelected}
				customFieldsSection={customFieldsSection}
				renderCardDetails={renderCardDetails}
				supportedPaymentMethods={supportedPaymentMethods}
				minimumEligibleAmountUSD={minimumEligibleAmountUSD}
				isMobile={isMobile}
				isReserveNowPayLaterSelected={isReserveNowPayLaterSelected}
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
				{hasOnlySinglePaymentMethod || isReserveNowPayLaterSelected
					? strings.MWEB_CHECKOUT_PAGE.PAY_WITH_CARD_TYPE
					: strings.CHECKOUT_PAGE.SELECT_PAYMENT_OPTION}
			</Text>

			<Conditional
				if={
					!(
						hasOnlySinglePaymentMethod ||
						isReserveNowPayLaterSelected
					)
				}
			>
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
			<Conditional if={isReserveNowPayLaterSelected}>
				<Text
					color={colors.GREY_DS.G2}
					typeSetLabel={TYPE_LABELS.UI_LABEL_REGULAR}
					className='block number-of-methods'
				>
					{strings.RESERVE_NOW_PAY_LATER.PAYMENT_TRUST}
				</Text>
			</Conditional>

			<StyledPaymentMethodsCardsWrapper>
				{modifiedPaymentMethods?.map(
					(
						{
							Icon,
							value: paymentMethod,
							subtext,
							decreaseOpacity,
							disabledRadioButton,
						}: TAvailablePaymentMethod,
						index: number,
					) => {
						const isSelected =
							paymentMethod === selectedPaymentMethod;
						return (
							<StyledPaymentMethodCard
								key={paymentMethod + index}
								isLastCard={
									availablePaymentMethods?.length ===
										index + 1 ||
									isReserveNowPayLaterSelected
								}
								$hasOnlySinglePaymentMethod={
									hasOnlySinglePaymentMethod ||
									isReserveNowPayLaterSelected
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
										decreaseOpacity && disabledRadioButton,
									)
								}
								tabIndex={0}
								onKeyDown={e =>
									onEnterKeyPress(
										e,
										onPaymentMethodSelected,
										index,
										paymentMethod,
										decreaseOpacity && disabledRadioButton,
									)
								}
								$decreaseOpacity={decreaseOpacity}
							>
								<Conditional
									if={
										!(
											hasOnlySinglePaymentMethod ||
											isReserveNowPayLaterSelected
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
											<RadioButton
												paymentMethod={paymentMethod}
												disabled={disabledRadioButton}
												isSelected={isSelected}
											/>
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
												{Icon}
											</Text>
											<Conditional if={subtext}>
												<Text
													color={colors.GREY_DS.G2}
													typeSetLabel={
														TYPE_LABELS.UI_LABEL_REGULAR
													}
													className='block'
												>
													{typeof subtext ===
													'function'
														? subtext({
																isMobile,
																amount: minimumEligibleAmountUSD,
														  })
														: subtext}
												</Text>
											</Conditional>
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

export type TAvailablePaymentMethod = {
	Icon: TPaymentMethodIcon;
	value: string;
	subtext?:
		| string
		| ReactElement
		| ((props: { isMobile?: boolean; amount?: number }) => ReactNode);
	decreaseOpacity?: boolean;
	disabledRadioButton?: boolean;
};
const modifyPaymentMethodsParams = ({
	availablePaymentMethods,
	supportedPaymentMethods,
	checkoutAmount,
	renderAffirmPromotionalMessage,
}: {
	availablePaymentMethods: TAvailablePaymentMethod[];
	supportedPaymentMethods?: TSupportedPaymentMethods;
	checkoutAmount?: number;
	renderAffirmPromotionalMessage: ({
		isMobile,
	}: {
		isMobile?: boolean | undefined;
	}) => ReactNode;
}) => {
	const {
		isAffirmPaymentMethodAvailable,
		isAmountLessThenMinEligibilityAmount,
	} = affirmStatus({
		supportedPaymentMethods,
		checkoutAmount,
	});

	const AffirmSubText = !isAmountLessThenMinEligibilityAmount
		? renderAffirmPromotionalMessage
		: AffirmDisabledMessage;

	return availablePaymentMethods?.map((paymentMethod: any) => ({
		...paymentMethod,
		subtext:
			isAffirmPaymentMethodAvailable &&
			paymentMethod.value === PAYMENT_METHOD.AFFIRM
				? AffirmSubText
				: paymentMethod.subtext,
		decreaseOpacity:
			isAmountLessThenMinEligibilityAmount &&
			paymentMethod.value === PAYMENT_METHOD.AFFIRM,
		disabledRadioButton:
			isAmountLessThenMinEligibilityAmount &&
			paymentMethod.value === PAYMENT_METHOD.AFFIRM,
	}));
};
