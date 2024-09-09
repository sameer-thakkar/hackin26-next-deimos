import React, { ReactElement, useEffect, useRef } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import {
	FormFieldsLayout,
	HeadingRegular,
	HeadingSmall,
} from 'Containers/mobile/customFields.style';

import Conditional from 'Components/common/conditional';

import {
	RadioButtonSelected,
	RadioButtonUnselected,
} from 'Assets/svg/bookingPage';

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

const PaymentLayout = styled(FormFieldsLayout)`
	border-bottom: revert;
	padding-bottom: 0;
	gap: 0;
`;

const PaymentMethodContainer = styled.div`
	display: flex;
	flex-direction: column;
`;

const Heading = styled(HeadingRegular)`
	display: flex;
	flex-direction: column;
	gap: 6px;

	.total-payment-available {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}
`;

const RadioButtonWrapper = styled.div`
	display: flex;
	gap: 12px;

	svg {
		height: 1.25rem;
		align-self: center;
		display: inline;
	}

	.label-container {
		display: flex;
		gap: 6px;
		align-items: center;

		${HeadingSmall} {
			margin-top: -2px;
		}
	}
`;

const PaymentContent = styled.div<{
	$isLastCard: boolean;
	$hasOnlySinglePaymentMethod: boolean;
}>`
	padding: 1.5rem 0;
	border-bottom: 1px solid ${colors.GREY.G7};
	display: flex;
	flex-direction: column;
	gap: 12px;

	${({ $hasOnlySinglePaymentMethod }) =>
		$hasOnlySinglePaymentMethod && 'padding-top: 0.75rem'};
	${({ $isLastCard }) => $isLastCard && 'border-bottom: initial'};
`;

export const MultiPaymentMethodSelection = ({
	availablePaymentMethods,
	selectedPaymentMethod,
	onPaymentMethodSelected,
	customFieldsSection,
	renderCardDetails,
	supportedPaymentMethods,
}: {
	availablePaymentMethods?: Array<{
		Icon: ReactElement;
		paymentMethod: string;
	}>;
	supportedPaymentMethods?: Array<any>;
	selectedPaymentMethod?: string;
	onPaymentMethodSelected: (...arg: any) => void;
	customFieldsSection?: ReactElement;
	renderCardDetails: any;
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
		<PaymentLayout id={PAYMENT_METHODS_CONTAINER_ID} ref={containerRef}>
			<Heading>
				<h3 data-qa-marker='card-deatils-header'>
					{hasOnlySinglePaymentMethod
						? strings.MWEB_CHECKOUT_PAGE.PAY_WITH_CARD_TYPE
						: strings.CHECKOUT_PAGE.SELECT_PAYMENT_OPTION}
				</h3>
				<Conditional if={!hasOnlySinglePaymentMethod}>
					<div className='total-payment-available'>
						{strings.formatString(
							strings.NUMBER_OF_PAYMENT_METHODS,
							availablePaymentMethods?.length ?? 0,
						)}
					</div>
				</Conditional>
			</Heading>
			<PaymentMethodContainer>
				{availablePaymentMethods?.map(
					(
						{ Icon, value: paymentMethod, subtext }: any,
						index: number,
					) => {
						const isSelected =
							paymentMethod === selectedPaymentMethod;

						return (
							<PaymentContent
								key={paymentMethod}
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
								onKeyDown={e =>
									onEnterKeyPress(
										e,
										onPaymentMethodSelected,
										index,
										paymentMethod,
									)
								}
								$hasOnlySinglePaymentMethod={
									hasOnlySinglePaymentMethod
								}
								$isLastCard={
									availablePaymentMethods?.length ===
									index + 1
								}
								tabIndex={0}
								role='button'
							>
								<Conditional if={!hasOnlySinglePaymentMethod}>
									<RadioButtonWrapper
										id={`radio-button-${paymentMethod}`}
										aria-checked={isSelected}
										role='radio'
									>
										{isSelected ? (
											<RadioButtonSelected
												aria-label={`selected - ${paymentMethod}`}
											/>
										) : (
											<RadioButtonUnselected
												aria-label={`unselected - ${paymentMethod}`}
											/>
										)}
										<div className='label-container'>
											<HeadingSmall>
												{getPaymentMethodDisplayName(
													supportedPaymentMethods,
													paymentMethod,
												)}
											</HeadingSmall>
											<Conditional if={subtext}>
												<HeadingSmall>
													{subtext}
												</HeadingSmall>
											</Conditional>
											<Icon />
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
