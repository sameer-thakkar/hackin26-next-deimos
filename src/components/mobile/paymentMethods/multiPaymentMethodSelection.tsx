import type { ReactElement } from 'react';
import React, { useEffect, useRef } from 'react';
import type { TSavedCard } from 'src/types/pricing';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import {
	FormFieldsLayout,
	HeadingSmall,
	HeadingXS,
} from 'Containers/mobile/customFields.style';

import Conditional from 'Components/common/conditional';
import {
	type TAvailablePaymentMethod,
	type TOnSelectPaymentMethodProps,
} from 'Components/common/paymentMethods/multiPaymentMethodSelection';
import {
	HorizontalLine,
	SavedCardSelection as MobileSavedCardSelection,
} from 'Components/common/paymentMethods/savedCardSelection';
import { RadioButton } from 'Components/common/radioButton';

import { useAppSelector } from 'Hooks/useAppSelector';
import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { onEnterKeyPress } from 'Utils/gen';
import {
	getBnplSavedCard,
	getPaymentMethodDisplayName,
	getPaymentMethodInfo,
	getPaymentSectionHeading,
} from 'Utils/paymentUtils';
import { hasCheckoutFlowSDKEnabledForCard } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import type { TPaymentGatewayType, TPaymentMethod } from 'Constants/constants';
import {
	PAYMENT_METHOD,
	PAYMENT_METHODS_CONTAINER_ID,
} from 'Constants/constants';

const PaymentLayout = styled(FormFieldsLayout)<{
	$hasOnlySinglePaymentMethod: boolean;
}>`
	border-bottom: revert;
	padding-bottom: 0;
`;

const otherPaymentMethodStyles = {
	container: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.12',
	}),
	titleText: css({
		textStyle: 'ui.label.regular',
	}),
	paymentMethodsContainer: {
		base: css({
			display: 'flex',
			flexDirection: 'column',
		}),
		withBorder: css({
			display: 'flex',
			flexDirection: 'column',
			borderWidth: '1px',
			borderColor: 'semantic.surface.light.grey.3',
			borderRadius: 'radius.12',
		}),
	},
};

const Heading = styled(HeadingSmall)`
	display: flex;
	flex-direction: column;
	gap: 6px;
`;

const RadioButtonWrapper = styled.div`
	display: flex;
	gap: 12px;

	svg {
		height: 1.25rem;
		align-self: flex-start;
		display: inline;
	}

	.label-container {
		display: flex;
		flex-direction: column;
	}

	.title-icon-container {
		display: flex;
		gap: 6px;
		align-items: center;

		${HeadingXS} {
			margin-top: -2px;
		}
	}
`;

const PaymentContent = styled.div<{
	$hasOnlySinglePaymentMethod?: boolean;
	$decreaseOpacity?: boolean;
	$isReserveNowPayLaterSelected?: boolean;
	$noGap?: boolean;
	$hideDisplay?: boolean;
}>`
	padding: 1.25rem 1rem;
	display: flex;
	flex-direction: column;
	gap: 12px;

	${({ $decreaseOpacity }) => $decreaseOpacity && 'opacity: 0.6'};

	${({ $hasOnlySinglePaymentMethod, $isReserveNowPayLaterSelected }) =>
		($hasOnlySinglePaymentMethod || $isReserveNowPayLaterSelected) &&
		'padding:0; '};

	.card-fields {
		display: ${({ $hideDisplay }) => ($hideDisplay ? 'none' : 'block')};
	}
`;

export type TCvvInputParams = {
	cvv: string;
	isCvvRequired: boolean;
	cardScheme: string;
	cardBin?: string;
};

const MobileMultiPaymentMethodSelection = ({
	availablePaymentMethods,
	selectedPaymentMethod,
	onPaymentMethodSelected,
	customFieldsSection,
	renderCardDetails,
	supportedPaymentMethods,
	minimumEligibleAmountUSD,
	isMobile,
	savedCards,
	selectedSavedCardId,
	userInputCvv,
	onEnterCvv,
	isReserveNowPayLaterSelected,
	labelToShowForOtherPaymentMethod,
	showLabelForOtherPaymentMethod,
	isRetryFlow,
	onSelectSavedCard,
	cardKey,
	isPayNowPage,
	showBnplSavedCard,
}: {
	availablePaymentMethods?: TAvailablePaymentMethod[];
	supportedPaymentMethods?: Array<any>;
	selectedPaymentMethod?: TPaymentMethod;
	onPaymentMethodSelected: (...arg: any) => void;
	customFieldsSection?: ReactElement;
	renderCardDetails: ((...args: any[]) => any) | undefined;
	minimumEligibleAmountUSD?: number;
	isMobile?: boolean;
	savedCards?: TSavedCard[];
	selectedSavedCardId?: string;
	userInputCvv?: string;
	onEnterCvv: (cvvInput: TCvvInputParams) => void;
	isReserveNowPayLaterSelected?: boolean;
	showLabelForOtherPaymentMethod: boolean;
	labelToShowForOtherPaymentMethod: string;
	isRetryFlow?: boolean;
	onSelectSavedCard: (args: TOnSelectPaymentMethodProps) => void;
	cardKey: number;
	isPayNowPage?: boolean;
	showBnplSavedCard?: boolean;
}) => {
	const intl = useIntlAdapter();
	const hasOnlySinglePaymentMethod = availablePaymentMethods?.length === 1;

	const containerRef = useRef<HTMLDivElement | null>(null);
	const paymentMethodInfo = getPaymentMethodInfo({
		supportedPaymentMethods,
		paymentMethod: selectedPaymentMethod ?? null,
	});
	const { bnplSavedCard } = useAppSelector(state => ({
		bnplSavedCard: getBnplSavedCard(
			state,
			paymentMethodInfo?.paymentGatewayType as TPaymentGatewayType,
		),
	}));

	const isInView = useOnScreen({
		ref: containerRef,
		options: {
			threshold: 0.25,
		},
		disconnectAfterOneIntersection: true,
	});

	useEffect(() => {
		if (isInView) {
			trackEvent({
				eventName: 'Checkout Page Section Viewed',
				Section: 'Payments',
			});
		}
	}, [isInView]);

	return (
		<PaymentLayout
			id={PAYMENT_METHODS_CONTAINER_ID}
			ref={containerRef}
			$hasOnlySinglePaymentMethod={hasOnlySinglePaymentMethod}
		>
			<div
				className={css({
					display: 'flex',
					flexDirection: 'column',
					gap: 'space.2',
				})}
			>
				<Heading>
					<h3 data-qa-marker='card-deatils-header'>
						{getPaymentSectionHeading({
							hasOnlySinglePaymentMethod,
							isReserveNowPayLaterSelected,
							isRetryFlow,
							isPayNowPage,
							intl,
						})}
					</h3>
				</Heading>
				<Conditional if={isReserveNowPayLaterSelected}>
					<Text
						textStyle='ui.label.small'
						color='core.grey.800'
						align='left'
						data-qa-marker='rnpl-payment-checkout-payment-card-description'
					>
						{intl.t('RESERVE_NOW_PAY_LATER.PAYMENT_TRUST')}
					</Text>
				</Conditional>
			</div>

			<div
				className={css({
					display: 'flex',
					flexDirection: 'column',
					gap: 'space.24',
				})}
			>
				<Conditional if={bnplSavedCard && showBnplSavedCard}>
					<MobileSavedCardSelection
						savedCards={[bnplSavedCard] as any}
						setCardForPayment={onSelectSavedCard}
						selectedSavedCardId={selectedSavedCardId}
						isMobile={isMobile}
						isBnplSavedCard
						title={intl.t('PAY_NOW.BNPL_SAVED_CARD_TITLE')}
					/>
				</Conditional>
				<MobileSavedCardSelection
					savedCards={savedCards ?? []}
					setCardForPayment={onSelectSavedCard}
					selectedSavedCardId={selectedSavedCardId}
					userInputCvv={userInputCvv ?? ''}
					onEnterCvv={onEnterCvv}
					isMobile={isMobile}
					title={intl.t('SAVED_CARDS.TITLE')}
				/>

				<OtherPaymentMethodSelection
					availablePaymentMethods={availablePaymentMethods}
					selectedPaymentMethod={selectedPaymentMethod}
					onPaymentMethodSelected={onPaymentMethodSelected}
					customFieldsSection={customFieldsSection}
					renderCardDetails={renderCardDetails}
					supportedPaymentMethods={supportedPaymentMethods}
					minimumEligibleAmountUSD={minimumEligibleAmountUSD}
					isMobile={isMobile}
					selectedSavedCardId={selectedSavedCardId}
					savedCards={savedCards}
					hasOnlySinglePaymentMethod={hasOnlySinglePaymentMethod}
					isReserveNowPayLaterSelected={
						isReserveNowPayLaterSelected ?? false
					}
					uniqueKey={cardKey}
					showLabelForOtherPaymentMethod={
						showLabelForOtherPaymentMethod
					}
					labelToShowForOtherPaymentMethod={
						labelToShowForOtherPaymentMethod
					}
				/>
			</div>
		</PaymentLayout>
	);
};

export default MobileMultiPaymentMethodSelection;

const OtherPaymentMethodSelection = ({
	availablePaymentMethods,
	selectedPaymentMethod,
	onPaymentMethodSelected,
	customFieldsSection,
	renderCardDetails,
	supportedPaymentMethods,
	minimumEligibleAmountUSD,
	isMobile,
	selectedSavedCardId,
	savedCards,
	hasOnlySinglePaymentMethod,
	isReserveNowPayLaterSelected,
	uniqueKey,
	showLabelForOtherPaymentMethod,
	labelToShowForOtherPaymentMethod,
}: {
	availablePaymentMethods?: TAvailablePaymentMethod[];
	supportedPaymentMethods?: Array<any>;
	selectedPaymentMethod?: string;
	onPaymentMethodSelected: (...arg: any) => void;
	customFieldsSection?: ReactElement;
	renderCardDetails: ((...args: any[]) => any) | undefined;
	minimumEligibleAmountUSD?: number;
	isMobile?: boolean;
	selectedSavedCardId?: string;
	savedCards?: TSavedCard[];
	hasOnlySinglePaymentMethod: boolean;
	isReserveNowPayLaterSelected: boolean;
	uniqueKey: number;
	showLabelForOtherPaymentMethod: boolean;
	labelToShowForOtherPaymentMethod: string;
}) => {
	const firstPaymentMethod = availablePaymentMethods?.[0]?.value;
	const hasNoSavedCards = !savedCards?.length;
	const isSingleCardPayment = hasNoSavedCards && hasOnlySinglePaymentMethod;
	const isReserveNowFlow = hasNoSavedCards && isReserveNowPayLaterSelected;
	const shouldUseSimplifiedStyling = isSingleCardPayment || isReserveNowFlow;
	const isCheckoutFlowSDKEnabledForCard = useAppSelector(
		hasCheckoutFlowSDKEnabledForCard,
	);

	return (
		<div className={otherPaymentMethodStyles.container}>
			<Conditional if={showLabelForOtherPaymentMethod}>
				<Text align='left' css={otherPaymentMethodStyles.titleText}>
					{labelToShowForOtherPaymentMethod}
				</Text>
			</Conditional>
			<div
				className={
					(isSingleCardPayment &&
						firstPaymentMethod === PAYMENT_METHOD.CARD) ||
					isReserveNowFlow
						? otherPaymentMethodStyles.paymentMethodsContainer.base
						: otherPaymentMethodStyles.paymentMethodsContainer
								.withBorder
				}
			>
				{availablePaymentMethods?.map(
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
								(!isSavedCardSelected || isReserveNowFlow)) ||
							isSingleCardPayment; // Don't show card payment method as selected when a saved card is being used;

						const showDivider =
							index !== availablePaymentMethods?.length - 1;

						const isRenderedCheckoutFlowCard =
							paymentMethod === PAYMENT_METHOD.CARD &&
							isCheckoutFlowSDKEnabledForCard &&
							!isSingleCardPayment &&
							(selectedPaymentMethod !== PAYMENT_METHOD.CARD ||
								(selectedPaymentMethod ===
									PAYMENT_METHOD.CARD &&
									selectedSavedCardId));
						return (
							<>
								<PaymentContent
									key={paymentMethod + index}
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
									$noGap={isRenderedCheckoutFlowCard}
									$hideDisplay={isRenderedCheckoutFlowCard}
									$hasOnlySinglePaymentMethod={
										shouldUseSimplifiedStyling
									}
									$isReserveNowPayLaterSelected={
										!!isReserveNowFlow
									}
									tabIndex={0}
									role='button'
									$decreaseOpacity={decreaseOpacity}
								>
									<Conditional
										if={!shouldUseSimplifiedStyling}
									>
										<RadioButtonWrapper
											id={`radio-button-${paymentMethod}`}
											aria-checked={isSelected}
											role='radio'
										>
											<RadioButton
												paymentMethod={paymentMethod}
												disabled={disabledRadioButton}
												isSelected={isSelected}
											/>
											<div className='label-container'>
												<div className='title-icon-container'>
													<HeadingXS>
														{getPaymentMethodDisplayName(
															supportedPaymentMethods,
															paymentMethod,
														)}
													</HeadingXS>
													{Icon}
												</div>
												<Conditional if={subtext}>
													{typeof subtext ===
													'function'
														? subtext({
																isMobile,
																amount: minimumEligibleAmountUSD,
														  })
														: subtext}
												</Conditional>
											</div>
										</RadioButtonWrapper>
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
												isSingleCardPayment ||
												isRenderedCheckoutFlowCard
											}
										>
											<div
												id={`card-details-${uniqueKey}`}
												key={`card-details-${uniqueKey}`}
												className='card-fields'
											>
												{renderCardDetails?.()}
											</div>
										</Conditional>
										<Conditional if={customFieldsSection}>
											{customFieldsSection}
										</Conditional>
									</Conditional>
								</PaymentContent>
								<Conditional
									if={showDivider && !isReserveNowFlow}
								>
									<HorizontalLine />
								</Conditional>
							</>
						);
					},
				)}
			</div>
		</div>
	);
};
