import type { ReactElement } from 'react';
import React, { useEffect, useRef, useState } from 'react';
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

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { onEnterKeyPress } from 'Utils/gen';
import {
	getPaymentMethodDisplayName,
	getPaymentSectionHeading,
} from 'Utils/paymentUtils';

import {
	PAYMENT_METHOD,
	PAYMENT_METHODS_CONTAINER_ID,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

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
	$hasOnlySinglePaymentMethod: boolean;
	$decreaseOpacity?: boolean;
	$isReserveNowPayLaterSelected?: boolean;
}>`
	padding: 1.25rem 1rem;
	display: flex;
	flex-direction: column;
	gap: 12px;
	${({ $decreaseOpacity }) => $decreaseOpacity && 'opacity: 0.6'};

	${({ $hasOnlySinglePaymentMethod, $isReserveNowPayLaterSelected }) =>
		($hasOnlySinglePaymentMethod || $isReserveNowPayLaterSelected) &&
		'padding:0; '};
`;

export type TCvvInputParams = {
	cvv: string;
	isCvvRequired: boolean;
	cardScheme: string;
	cardBin: string;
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
	setCardForPayment,
	selectedSavedCardId,
	userInputCvv,
	onEnterCvv,
	isReserveNowPayLaterSelected,
	labelToShowForOtherPaymentMethod,
	showLabelForOtherPaymentMethod,
	isRetryFlow,
}: {
	availablePaymentMethods?: TAvailablePaymentMethod[];
	supportedPaymentMethods?: Array<any>;
	selectedPaymentMethod?: string;
	onPaymentMethodSelected: (...arg: any) => void;
	customFieldsSection?: ReactElement;
	renderCardDetails: ((...args: any[]) => any) | undefined;
	minimumEligibleAmountUSD?: number;
	isMobile?: boolean;
	savedCards?: TSavedCard[];
	setCardForPayment: (args: TOnSelectPaymentMethodProps) => void;
	selectedSavedCardId?: string;
	userInputCvv?: string;
	onEnterCvv: (cvvInput: TCvvInputParams) => void;
	isReserveNowPayLaterSelected?: boolean;
	showLabelForOtherPaymentMethod: boolean;
	labelToShowForOtherPaymentMethod: string;
	isRetryFlow?: boolean;
}) => {
	const hasOnlySinglePaymentMethod = availablePaymentMethods?.length === 1;
	const containerRef = useRef<HTMLDivElement | null>(null);
	const [cardKey, setCardKey] = useState<number>(Date.now());

	const isInView = useOnScreen({
		ref: containerRef,
		options: {
			threshold: 0.25,
		},
		disconnectAfterOneIntersection: true,
	});

	const onSelectSavedCard = (args: TOnSelectPaymentMethodProps) => {
		// Force unmount/remount by changing the key
		if (
			selectedPaymentMethod === PAYMENT_METHOD.CARD &&
			!selectedSavedCardId
		)
			setCardKey(Date.now());

		// Call onChange after a minimal delay to ensure the component unmounts first
		setTimeout(() => {
			setCardForPayment(args);
		}, 0);
	};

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
						{strings.RESERVE_NOW_PAY_LATER.PAYMENT_TRUST}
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
				<MobileSavedCardSelection
					savedCards={savedCards ?? []}
					setCardForPayment={onSelectSavedCard}
					selectedSavedCardId={selectedSavedCardId}
					userInputCvv={userInputCvv ?? ''}
					onEnterCvv={onEnterCvv}
					isMobile={isMobile}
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
	hasOnlySinglePaymentMethod: boolean;
	isReserveNowPayLaterSelected: boolean;
	uniqueKey: number;
	showLabelForOtherPaymentMethod: boolean;
	labelToShowForOtherPaymentMethod: string;
}) => {
	return (
		<div className={otherPaymentMethodStyles.container}>
			<Conditional if={showLabelForOtherPaymentMethod}>
				<Text align='left' css={otherPaymentMethodStyles.titleText}>
					{labelToShowForOtherPaymentMethod}
				</Text>
			</Conditional>
			<div
				className={
					(hasOnlySinglePaymentMethod &&
						selectedPaymentMethod === PAYMENT_METHOD.CARD) ||
					isReserveNowPayLaterSelected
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
								(!isSavedCardSelected ||
									isReserveNowPayLaterSelected)) ||
							hasOnlySinglePaymentMethod; // Don't show card payment method as selected when a saved card is being used;

						const showDivider =
							index !== availablePaymentMethods?.length - 1;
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
									$hasOnlySinglePaymentMethod={
										hasOnlySinglePaymentMethod
									}
									$isReserveNowPayLaterSelected={
										!!isReserveNowPayLaterSelected
									}
									tabIndex={0}
									role='button'
									$decreaseOpacity={decreaseOpacity}
								>
									<Conditional
										if={
											!(
												hasOnlySinglePaymentMethod ||
												!!isReserveNowPayLaterSelected
											)
										}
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
									<Conditional if={isSelected}>
										<Conditional
											if={
												selectedPaymentMethod ===
													PAYMENT_METHOD.CARD ||
												hasOnlySinglePaymentMethod
											}
										>
											<div
												id={`card-details-${uniqueKey}`}
												key={`card-details-${uniqueKey}`}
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
									if={
										showDivider &&
										!isReserveNowPayLaterSelected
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
	);
};
