import type { ReactNode } from 'react';
import React, { useEffect, useState } from 'react';
import type { ReactElement } from 'react-markdown/lib/react-markdown';
import type { TSavedCard } from 'src/types/pricing';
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
import RevolutPay from '@headout/onix/web/ui/payment/RevolutLogoDark';
import CreditCard from '@headout/onix/web/ui/stroke/CreditCard';
import { css } from '@headout/pixie/css';

import { FloatingDropdown } from 'Containers/common/fields/floatingDropdown';

import Conditional from 'Components/common/conditional';
import { useIsSaveCardEnabled } from 'Components/common/paymentFields/saveCardCheckbox/hook/useIsSaveCardSupported';
import {
	HorizontalLine,
	SavedCardSelection as DesktopSavedCardSelection,
} from 'Components/common/paymentMethods/savedCardSelection';
import SelectionDropdown from 'Components/common/selectionDropdown';
import type { TCvvInputParams } from 'Components/mobile/paymentMethods/multiPaymentMethodSelection';
import MobileMultiPaymentMethodSelection from 'Components/mobile/paymentMethods/multiPaymentMethodSelection';

import { FPXSvg } from 'Assets/svg/payment/FPX';
import { PayPalSvg } from 'Assets/svg/payment/PayPalSvg';

import { useAppSelector } from 'Hooks/useAppSelector';
import {
	trackCheckoutDropdownClicked,
	trackEvent,
	trackPaymentFieldAdded,
} from 'Utils/analytics';
import { onEnterKeyPress } from 'Utils/gen';
import { modifyPaymentMethodsParams } from 'Utils/paymentMethods/modifyPaymentMethod';
import {
	getBnplSavedCard,
	getCustomPaymentFieldLabel,
	getPaymentMethodDisplayName,
	getPaymentMethodInfo,
	getPaymentSectionHeading,
} from 'Utils/paymentUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getUser, hasCheckoutFlowSDKEnabledForCard } from 'Utils/stateUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import {
	formatErrorMessage,
	validateRequiredCvvForSavedCard,
} from 'Utils/validationUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	SELECTED_PAYMENT_TIME_OPTIONS,
	TRIGGERED_BY,
} from 'Constants/analytics';
import type { TPaymentGatewayType, TPaymentMethod } from 'Constants/constants';
import {
	DROPDOWN_TYPES,
	PAYMENT_GATEWAY_TYPE,
	PAYMENT_METHOD,
	PAYMENT_METHODS_CONTAINER_ID,
} from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import {
	affirmStatus,
	trackAffirmPaymentStatusEventProps,
} from '../affirmPromotionalMessages';
import { RadioButton } from '../radioButton';

const StyledPaymentMethodCard = styled.div<{
	isSelected?: boolean;
	$hasOnlySinglePaymentMethod?: boolean;
	$decreaseOpacity?: boolean;
	$noGap?: boolean;
	$hideDisplay?: boolean;
}>`
	cursor: pointer;
	padding: 1.25rem 1rem;
	display: flex;
	flex-direction: column;
	${({ $noGap }) => !$noGap && 'gap: 1.5rem;'};
	${({ $decreaseOpacity }) => $decreaseOpacity && 'opacity: 0.6'};

	${({ $hasOnlySinglePaymentMethod }) =>
		$hasOnlySinglePaymentMethod && 'padding:0; '};

	svg {
		align-self: center;
		display: inline;
	}
	.card-content {
		align-content: center;
		width: auto;
		display: flex;
		flex-direction: row;

		.radio-button {
			margin-right: 1rem;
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

		.custom-field-wrapper {
			width: 50%;
		}

		display: ${({ $hideDisplay }) => ($hideDisplay ? 'none' : 'block')};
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
			.custom-field-wrapper {
				.custom-field-wrapper {
					width: 100%;
				}
				.card-fields {
					margin-top: -0.5rem;
				}
			}

			display: ${({ $hideDisplay }) => ($hideDisplay ? 'none' : 'block')};
		}
	}
`;

const StyledPaymentMethodsWrapper = styled.div<{ $removeTopMargin?: boolean }>`
	margin-top: 6.25rem;
	display: flex;
	flex-direction: column;
	gap: 1.5rem;

	@media (max-width: 768px) {
		margin-top: 2rem;
	}

	${({ $removeTopMargin }) => $removeTopMargin && `margin-top: 0;`}
`;

const otherPaymentMethodStyles = {
	container: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.12',
	}),
	titleText: css({
		textStyle: 'ui.label.regular',
		fontSize: 'font.size.14',
		fontWeight: 'font.weight.300',
		lineHeight: 'lh.16',
		letterSpacing: 'ls.0',
	}),
	paymentMethodsContainerBase: css({
		display: 'flex',
		flexDirection: 'column',
	}),
	paymentMethodsContainerWithBorder: css({
		display: 'flex',
		flexDirection: 'column',
		borderWidth: '1px',
		borderColor: 'semantic.surface.light.grey.3',
		borderRadius: 'radius.12',
	}),
};

export type TOnSelectPaymentMethodProps = {
	paymentMethod: TPaymentMethod;
	triggeredBy?: typeof TRIGGERED_BY.USER;
	savedCardId?: string;
	tokenizedCvv?: string;
	isCvvRequired?: boolean;
	cardScheme?: string;
	cardBin?: string;
};

type Props = {
	selectedPaymentMethod?: TPaymentMethod;
	supportedPaymentMethods?: any[];
	onChange: (args: TOnSelectPaymentMethodProps) => void;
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
	savedCards?: TSavedCard[];
	selectedSavedCardId?: string;
	userInputCvv?: string;
	isReserveNowPayLaterSelected?: boolean;
	isRetryFlow?: boolean;
	isPayNowPage?: boolean;
	showBnplSavedCard?: boolean;
};

const PAYMENT_METHOD_ICONS = {
	[PAYMENT_METHOD.CARD]: <Icon svg={CreditCard} height={24} width={24} />,
	[PAYMENT_METHOD.APPLE_PAY]: <Icon svg={ApplePay} height={20} width={20} />,
	[PAYMENT_METHOD.GOOGLE_PAY]: <Icon svg={GPay} height={24} width={24} />,
	[PAYMENT_METHOD.PAYPAL]: <Icon svg={PayPalSvg} height={24} width={24} />,
	[PAYMENT_METHOD.PAYPAL_PAY_LATER]: (
		<Icon svg={PayPalSvg} height={24} width={24} />
	),
	[PAYMENT_METHOD.IDEAL]: <Icon svg={IDeal} width={24} />,
	[PAYMENT_METHOD.FPX_ONLINE_BANKING]: (
		<Icon svg={FPXSvg} height={24} width={24} />
	),
	[PAYMENT_METHOD.AFFIRM]: <Icon svg={Affirm} width={20} />,
	[PAYMENT_METHOD.REVOLUT_PAY]: (
		<Icon svg={RevolutPay} height={28} width={28} />
	),
};

type TPaymentMethodIcon =
	(typeof PAYMENT_METHOD_ICONS)[keyof typeof PAYMENT_METHOD_ICONS];

export type TAvailablePaymentMethod = {
	Icon: TPaymentMethodIcon;
	value: TPaymentMethod;
	subtext?:
		| string
		| ReactElement
		| ((props: { isMobile?: boolean; amount?: number }) => ReactNode);
	decreaseOpacity?: boolean;
	disabledRadioButton?: boolean;
};

const getPaymentOptions = (
	supportedPaymentMethods: any,
	isReserveNowPayLaterSelected: boolean | undefined,
	intlAdapter: TIntlAdapter,
) => {
	const paymentMethodLabels = intlAdapter.getMessage(
		'PAYMENT_METHOD',
	) as Record<string, string>;
	// Filter for only Card payment method when Reserve Now Pay Later is selected
	const filteredPaymentMethods = isReserveNowPayLaterSelected
		? supportedPaymentMethods?.filter(
				({ paymentMethod }: { paymentMethod: TPaymentMethod }) =>
					paymentMethod === PAYMENT_METHOD.CARD,
		  )
		: supportedPaymentMethods;

	return filteredPaymentMethods?.map(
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
				paymentMethodLabels[paymentMethod] ||
				displayName ||
				capitalizeFirstLetter(
					String(paymentMethod).split('_').join(' '),
				),
			Icon: PAYMENT_METHOD_ICONS[paymentMethod],
			subtext,
		}),
	);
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
	renderAffirmPromotionalMessage,
	checkoutAmount,
	isReserveNowPayLaterSelected,
	savedCards,
	selectedSavedCardId,
	userInputCvv,
	isRetryFlow,
	isPayNowPage,
	showBnplSavedCard,
}: Props) => {
	const intlAdapter = useIntlAdapter();
	const [cardKey, setCardKey] = useState<number>(Date.now());
	const isCheckoutFlowSDKEnabledForCard = useAppSelector(
		hasCheckoutFlowSDKEnabledForCard,
	);

	const availablePaymentMethods = getPaymentOptions(
		supportedPaymentMethods,
		isReserveNowPayLaterSelected,
		intlAdapter,
	);
	const paymentMethodInfo = getPaymentMethodInfo({
		supportedPaymentMethods,
		paymentMethod: selectedPaymentMethod ?? null,
	});
	const { user, bnplSavedCard } = useAppSelector(state => ({
		user: getUser(state),
		bnplSavedCard: getBnplSavedCard(
			state,
			paymentMethodInfo?.paymentGatewayType as TPaymentGatewayType,
		),
	}));
	const isSaveCardEnabled = useIsSaveCardEnabled();

	const hasOnlySinglePaymentMethod = availablePaymentMethods?.length === 1;
	const firstPaymentMethod = availablePaymentMethods?.[0]?.value;
	const hasNoSavedCards = !savedCards?.length;
	const isSingleCardPayment = hasNoSavedCards && hasOnlySinglePaymentMethod;
	const isReserveNowFlow = hasNoSavedCards && isReserveNowPayLaterSelected;
	const shouldUseSimplifiedStyling = isSingleCardPayment || isReserveNowFlow;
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
				eventName: ANALYTICS_EVENTS.PAYMENT_METHOD_STATUS_TOGGLED,
				...trackAffirmPaymentStatusEventProps({
					supportedPaymentMethods,
					checkoutAmount,
				}),
			});
		}
	}, [isAffirmPaymentMethodAvailable, isAmountLessThenMinEligibilityAmount]);

	useEffect(() => {
		if (savedCards && savedCards.length > 0 && !selectedPaymentMethod) {
			onChange({
				paymentMethod: PAYMENT_METHOD.CARD,
				savedCardId: savedCards[0].id,
				cardScheme: savedCards[0].cardScheme,
				isCvvRequired: savedCards[0].isCvvRequired,
				cardBin: savedCards[0].cardBin,
				triggeredBy: TRIGGERED_BY.AUTOMATIC,
			});

			if (!savedCards[0]?.isCvvRequired)
				trackPaymentDetailsAdded({
					paymentMethod: 'SAVED_CARD',
					triggeredBy: TRIGGERED_BY.AUTOMATIC,
				});
		} else if (
			(hasOnlySinglePaymentMethod && !selectedPaymentMethod) ||
			(isReserveNowPayLaterSelected &&
				selectedPaymentMethod !== PAYMENT_METHOD.CARD)
		) {
			onChange({
				paymentMethod: isReserveNowPayLaterSelected
					? PAYMENT_METHOD.CARD
					: firstPaymentMethod,
				triggeredBy: TRIGGERED_BY.AUTOMATIC,
			});
		}
	}, [
		firstPaymentMethod,
		hasOnlySinglePaymentMethod,
		selectedPaymentMethod,
		isReserveNowPayLaterSelected,
		savedCards,
	]);

	useEffect(() => {
		const jsCustomFields = customFields;
		const jsCustomFieldValues = customFieldValues;
		const areAllFieldsSet =
			jsCustomFields?.length > 0 &&
			jsCustomFields?.every(
				({ id }: any) =>
					selectedPaymentMethod &&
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
					selectedPaymentMethod &&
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
							// @ts-ignore-next-line. To be fixed by the code owner
							error={
								showError &&
								formatErrorMessage(
									intlAdapter,
									intlAdapter.t('PLEASE_SELECT'),
								)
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
									noOptionsText={intlAdapter.t(
										'MWEB_CHECKOUT_PAGE.UNAVAILABLE_OPTION',
									)}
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
		paymentMethod: TPaymentMethod,
		disableClick?: boolean,
	) => {
		if (disableClick) return; // Disable click

		if (
			selectedPaymentMethod === PAYMENT_METHOD.CARD &&
			!selectedSavedCardId &&
			paymentMethod !== PAYMENT_METHOD.CARD
		)
			setCardKey(Date.now());

		const isSwitchingBetweenCardOptions =
			selectedSavedCardId &&
			selectedPaymentMethod === PAYMENT_METHOD.CARD &&
			paymentMethod === PAYMENT_METHOD.CARD;

		// Allow selection when:
		// 1. Switching to a different payment method OR
		// 2. Switching between saved card and regular card payment
		if (
			selectedPaymentMethod !== paymentMethod ||
			isSwitchingBetweenCardOptions
		) {
			onChange({
				paymentMethod,
				savedCardId: undefined,
				tokenizedCvv: undefined,
				isCvvRequired: false,
				cardBin: undefined,
			});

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

	const onEnterCvv = ({
		cvv,
		isCvvRequired,
		cardScheme,
		cardBin,
	}: TCvvInputParams) => {
		onChange({
			paymentMethod: PAYMENT_METHOD.CARD,
			savedCardId: selectedSavedCardId,
			tokenizedCvv: cvv,
			isCvvRequired,
			cardScheme,
			cardBin,
		});

		const { isValid } = validateRequiredCvvForSavedCard(
			cvv,
			cardScheme,
			intlAdapter,
		);

		if (isValid) {
			trackPaymentFieldAdded({
				fieldName: 'CVV',
				paymentType: 'SAVED_CARD',
				paymentGateway: PAYMENT_GATEWAY_TYPE.CHECKOUT,
				paymentGatewayType: PAYMENT_GATEWAY_TYPE.CHECKOUT,
			});

			trackPaymentDetailsAdded({
				paymentMethod: 'SAVED_CARD',
				triggeredBy: TRIGGERED_BY.USER,
			});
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

	const onSelectSavedCard = (args: TOnSelectPaymentMethodProps) => {
		// Force unmount/remount by changing the key
		if (
			selectedPaymentMethod === PAYMENT_METHOD.CARD &&
			!selectedSavedCardId
		)
			setCardKey(Date.now());

		// Call onChange after a minimal delay to ensure the component unmounts first
		setTimeout(() => {
			onChange(args);
		}, 0);

		if (!args?.isCvvRequired)
			trackPaymentDetailsAdded({
				paymentMethod: 'SAVED_CARD',
				triggeredBy: TRIGGERED_BY.USER,
			});
	};

	const showLabelForOtherPaymentMethod =
		(isPayNowPage ? bnplSavedCard : false) ||
		(isSaveCardEnabled &&
			!!savedCards?.length &&
			supportedPaymentMethods?.some(
				method =>
					method?.paymentMethod === PAYMENT_METHOD.CARD &&
					method?.paymentGatewayType ===
						PAYMENT_GATEWAY_TYPE.CHECKOUT,
			) &&
			!!user);

	const labelToShowForOtherPaymentMethod =
		hasOnlySinglePaymentMethod &&
		modifiedPaymentMethods?.some(
			(method: any) => method?.value === PAYMENT_METHOD.CARD,
		)
			? intlAdapter.t('CHECKOUT_PAGE.OR_USE_ANOTHER_CARD')
			: intlAdapter.t('CHECKOUT_PAGE.OTHER_PAYMENT_OPTIONS');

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
				savedCards={savedCards}
				selectedSavedCardId={selectedSavedCardId}
				userInputCvv={userInputCvv}
				onEnterCvv={onEnterCvv}
				showLabelForOtherPaymentMethod={
					!!showLabelForOtherPaymentMethod
				}
				labelToShowForOtherPaymentMethod={
					labelToShowForOtherPaymentMethod
				}
				isRetryFlow={isRetryFlow}
				onSelectSavedCard={onSelectSavedCard}
				cardKey={cardKey}
				isPayNowPage={isPayNowPage}
				showBnplSavedCard={showBnplSavedCard}
			/>
		);
	}

	return (
		<StyledPaymentMethodsWrapper
			id={PAYMENT_METHODS_CONTAINER_ID}
			$removeTopMargin={isRetryFlow || isPayNowPage}
		>
			<div
				className={css({
					display: 'flex',
					flexDirection: 'column',
					gap: 'space.4',
				})}
			>
				<Text
					as='h2'
					color={colors.GREY_DS.G2}
					typeSetLabel={TYPE_LABELS.HEADING_LARGE}
					className='block'
				>
					{getPaymentSectionHeading({
						hasOnlySinglePaymentMethod,
						isReserveNowPayLaterSelected,
						isRetryFlow,
						isPayNowPage,
						intl: intlAdapter,
					})}
				</Text>
				<Conditional if={isReserveNowPayLaterSelected}>
					<Text
						color={colors.GREY_DS.G2}
						typeSetLabel={TYPE_LABELS.UI_LABEL_REGULAR}
						className='block number-of-methods'
						data-qa-marker='rnpl-payment-checkout-payment-card-description'
					>
						{intlAdapter.t('RESERVE_NOW_PAY_LATER.PAYMENT_TRUST')}
					</Text>
				</Conditional>
			</div>

			<div
				className={css({
					display: 'flex',
					flexDirection: 'column',
					gap: '2rem',
				})}
			>
				<Conditional if={bnplSavedCard && showBnplSavedCard}>
					<DesktopSavedCardSelection
						savedCards={[bnplSavedCard] as unknown as TSavedCard[]}
						setCardForPayment={onSelectSavedCard}
						selectedSavedCardId={selectedSavedCardId}
						isBnplSavedCard
						title={intlAdapter.t('PAY_NOW.BNPL_SAVED_CARD_TITLE')}
					/>
				</Conditional>
				<DesktopSavedCardSelection
					savedCards={savedCards ?? []}
					setCardForPayment={onSelectSavedCard}
					selectedSavedCardId={selectedSavedCardId}
					userInputCvv={userInputCvv ?? ''}
					onEnterCvv={onEnterCvv}
					title={intlAdapter.t('SAVED_CARDS.TITLE')}
				/>
				<div className={otherPaymentMethodStyles.container}>
					<Conditional if={showLabelForOtherPaymentMethod}>
						<Text
							align='left'
							css={otherPaymentMethodStyles.titleText}
						>
							{labelToShowForOtherPaymentMethod}
						</Text>
					</Conditional>
					<div
						className={
							(isSingleCardPayment &&
								firstPaymentMethod === PAYMENT_METHOD.CARD) ||
							isReserveNowFlow
								? otherPaymentMethodStyles.paymentMethodsContainerBase
								: otherPaymentMethodStyles.paymentMethodsContainerWithBorder
						}
					>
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
								const isSavedCardSelected =
									paymentMethod === PAYMENT_METHOD.CARD &&
									!!selectedSavedCardId;

								const isSelected =
									(paymentMethod === selectedPaymentMethod &&
										(!isSavedCardSelected ||
											isReserveNowFlow)) ||
									isSingleCardPayment; // Don't show card payment method as selected when a saved card is being used;

								const showDivider =
									index !==
									modifiedPaymentMethods?.length - 1;

								const isRenderedCheckoutFlowCard =
									paymentMethod === PAYMENT_METHOD.CARD &&
									isCheckoutFlowSDKEnabledForCard &&
									!isSingleCardPayment &&
									(selectedPaymentMethod !==
										PAYMENT_METHOD.CARD ||
										(selectedPaymentMethod ===
											PAYMENT_METHOD.CARD &&
											selectedSavedCardId));

								return (
									<>
										<StyledPaymentMethodCard
											key={paymentMethod + index}
											$hasOnlySinglePaymentMethod={
												shouldUseSimplifiedStyling
											}
											$noGap={isRenderedCheckoutFlowCard}
											$hideDisplay={
												isRenderedCheckoutFlowCard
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
													decreaseOpacity &&
														disabledRadioButton,
												)
											}
											tabIndex={0}
											onKeyDown={e =>
												onEnterKeyPress(
													e,
													onPaymentMethodSelected,
													index,
													paymentMethod,
													decreaseOpacity &&
														disabledRadioButton,
												)
											}
											$decreaseOpacity={decreaseOpacity}
										>
											<Conditional
												if={!shouldUseSimplifiedStyling}
											>
												<div
													className='card-content radio-button'
													role='radio'
													aria-checked={isSelected}
													id={`radio-button-${paymentMethod}`}
												>
													<div className='radio-button'>
														<RadioButton
															paymentMethod={
																paymentMethod
															}
															disabled={
																disabledRadioButton
															}
															isSelected={
																isSelected
															}
														/>
													</div>
													<div className='text-content'>
														<Text
															as='label'
															for={`radio-button-${paymentMethod}`}
															color={
																colors.GREY_DS
																	.G2
															}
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
														<Conditional
															if={subtext}
														>
															<Text
																color={
																	colors
																		.GREY_DS
																		.G2
																}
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
											<Conditional
												if={
													isSelected ||
													// Loading the card details for checkout flow SDK in the background for latency reasons
													isRenderedCheckoutFlowCard
												}
											>
												<Conditional
													if={
														selectedPaymentMethod ===
															PAYMENT_METHOD.CARD ||
														customFieldsSection ||
														isSingleCardPayment ||
														isRenderedCheckoutFlowCard
													}
												>
													<div className='custom-fields'>
														<Conditional
															if={
																selectedPaymentMethod ===
																	PAYMENT_METHOD.CARD ||
																isSingleCardPayment ||
																isRenderedCheckoutFlowCard
															}
														>
															<div
																className='card-fields'
																key={`card-details-${cardKey}`}
															>
																{renderCardDetails?.()}
															</div>
														</Conditional>
														<Conditional
															if={
																customFieldsSection
															}
														>
															{
																customFieldsSection
															}
														</Conditional>
													</div>
												</Conditional>
											</Conditional>
										</StyledPaymentMethodCard>
										<Conditional
											if={
												showDivider && !isReserveNowFlow
											}
										>
											<HorizontalLine />
										</Conditional>
									</>
								);
							},
						)}
					</div>
				</div>
				<Conditional if={isReserveNowFlow}>
					<HorizontalLine />
				</Conditional>
			</div>
		</StyledPaymentMethodsWrapper>
	);
};

export default MultiPaymentMethodSelection;
