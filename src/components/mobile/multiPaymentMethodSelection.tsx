import type { ReactElement } from 'react';
import React, { useEffect, useRef } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import {
	FormFieldsLayout,
	HeadingSmall,
	HeadingXS,
} from 'Containers/mobile/customFields.style';

import Conditional from 'Components/common/conditional';
import type { TAvailablePaymentMethod } from 'Components/common/multiPaymentMethodSelection';
import { RadioButton } from 'Components/common/radioButton';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { onEnterKeyPress } from 'Utils/gen';
import { getPaymentMethodDisplayName } from 'Utils/paymentUtils';

import {
	PAYMENT_METHOD,
	PAYMENT_METHODS_CONTAINER_ID,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const PaymentLayout = styled(FormFieldsLayout)<{
	$hasOnlySinglePaymentMethod: boolean;
}>`
	border-bottom: revert;
	padding-bottom: ${({ $hasOnlySinglePaymentMethod }) =>
		$hasOnlySinglePaymentMethod ? '1.25rem' : 0};
	gap: 0;
`;

const PaymentMethodContainer = styled.div`
	display: flex;
	flex-direction: column;
`;

const Heading = styled(HeadingSmall)`
	display: flex;
	flex-direction: column;
	gap: 6px;

	.total-payment-available {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}
`;

const RadioButtonWrapper = styled.div`
	display: flex;
	gap: 8px;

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
	$isLastCard: boolean;
	$hasOnlySinglePaymentMethod: boolean;
	$decreaseOpacity?: boolean;
	$isReserveNowPayLaterSelected?: boolean;
}>`
	padding: 1.5rem 0;
	border-bottom: 1px solid ${colors.GREY.G7};
	display: flex;
	flex-direction: column;
	gap: 12px;
	${({ $decreaseOpacity }) => $decreaseOpacity && 'opacity: 0.6'};

	${({ $hasOnlySinglePaymentMethod, $isReserveNowPayLaterSelected }) =>
		($hasOnlySinglePaymentMethod || $isReserveNowPayLaterSelected) &&
		'padding:0; padding-top: 0.75rem'};
	${({ $isLastCard }) => $isLastCard && 'border-bottom: initial'};
`;

const MobileMultiPaymentMethodSelection = ({
	availablePaymentMethods,
	selectedPaymentMethod,
	onPaymentMethodSelected,
	customFieldsSection,
	renderCardDetails,
	supportedPaymentMethods,
	minimumEligibleAmountUSD,
	isMobile,
	isReserveNowPayLaterSelected,
}: {
	availablePaymentMethods?: TAvailablePaymentMethod[];
	supportedPaymentMethods?: Array<any>;
	selectedPaymentMethod?: string;
	onPaymentMethodSelected: (...arg: any) => void;
	customFieldsSection?: ReactElement;
	renderCardDetails: any;
	minimumEligibleAmountUSD?: number;
	isMobile?: boolean;
	isReserveNowPayLaterSelected?: boolean;
}) => {
	const hasOnlySinglePaymentMethod = availablePaymentMethods?.length === 1;
	const containerRef = useRef<HTMLDivElement | null>(null);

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
			<Heading>
				<h3 data-qa-marker='card-deatils-header'>
					{hasOnlySinglePaymentMethod || isReserveNowPayLaterSelected
						? strings.MWEB_CHECKOUT_PAGE.PAY_WITH_CARD_TYPE
						: strings.CHECKOUT_PAGE.SELECT_PAYMENT_OPTION}
				</h3>
				<Conditional
					if={
						!(
							hasOnlySinglePaymentMethod ||
							isReserveNowPayLaterSelected
						)
					}
				>
					<div className='total-payment-available'>
						{strings.formatString(
							strings.NUMBER_OF_PAYMENT_METHODS,
							availablePaymentMethods?.length ?? 0,
						)}
					</div>
				</Conditional>
				<Conditional if={isReserveNowPayLaterSelected}>
					<div className='total-payment-available'>
						{strings.RESERVE_NOW_PAY_LATER.PAYMENT_TRUST}
					</div>
				</Conditional>
			</Heading>
			<PaymentMethodContainer>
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
						const isSelected =
							paymentMethod === selectedPaymentMethod;

						return (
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
										decreaseOpacity && disabledRadioButton,
									)
								}
								onKeyDown={e =>
									onEnterKeyPress(
										e,
										onPaymentMethodSelected,
										index,
										paymentMethod,
										decreaseOpacity && disabledRadioButton,
									)
								}
								$hasOnlySinglePaymentMethod={
									hasOnlySinglePaymentMethod
								}
								$isLastCard={
									availablePaymentMethods?.length ===
										index + 1 ||
									!!isReserveNowPayLaterSelected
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
												{typeof subtext === 'function'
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
											PAYMENT_METHOD.CARD
										}
									>
										{renderCardDetails()}
									</Conditional>
									<Conditional if={customFieldsSection}>
										{customFieldsSection}
									</Conditional>
								</Conditional>
							</PaymentContent>
						);
					},
				)}
			</PaymentMethodContainer>
		</PaymentLayout>
	);
};

export default MobileMultiPaymentMethodSelection;
