import type { ReactElement } from 'react';
import { useEffect, useRef } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { RadioButton } from 'Components/common/radioButton';

import { DisabledWallet, WalletSmall } from 'Assets/svg/rnpl';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';
import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';

import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

import { useBreakupContext } from '../bookingItineraryCard/hooks/useBreakupContext';

const spacingBottom = css({
	paddingBottom: 'space.16',
});

const spacingTop = css({
	paddingTop: 'space.16',
});

const Heading = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	color: rgba(68, 68, 68, 1);
`;

const PaymentDisplayName = styled.div<{ $disabled: boolean }>`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	margin-top: -4px;
	color: ${({ $disabled }) =>
		$disabled ? 'rgba(136, 136, 136, 1)' : 'rgba(68, 68, 68, 1)'};
`;

const PaymentMethod = ({
	isSelected,
	title,
	desc,
	hasBottomSpacing,
	disabled = false,
	onRadioButtonToggle,
	paymentName,
}: {
	isSelected: boolean;
	title: string | ReactElement;
	desc?: string;
	hasBottomSpacing?: boolean;
	disabled?: boolean;
	onRadioButtonToggle: () => void;
	paymentName: string;
}) => (
	<>
		<button
			onClick={onRadioButtonToggle}
			className={`${hasBottomSpacing ? spacingBottom : spacingTop} ${css({
				display: 'flex',
				alignItems: 'center',
				gap: 'space.16',

				'& > svg': {
					height: '1.25rem',
					alignSelf: 'flex-start',
					display: 'inline',
				},
			})}`}
		>
			<RadioButton
				paymentMethod={paymentName}
				disabled={disabled}
				isSelected={isSelected}
			/>
			<div
				className={css({
					display: 'flex',
					flexDirection: 'column',
					gap: 'space.4',
					alignItems: 'flex-start',
				})}
			>
				<PaymentDisplayName $disabled={disabled}>
					{title}
				</PaymentDisplayName>
				<Conditional if={!!desc}>
					<div
						className={`${css({
							textStyle: 'Semantics/Para/Regular',
							color: 'rgba(68, 68, 68, 1)',
							textAlign: 'left',
						})} ${
							disabled
								? css({
										color: 'rgba(136, 136, 136, 1)',
								  })
								: ''
						}`}
					>
						{desc}
					</div>
				</Conditional>
			</div>
		</button>
		<Conditional if={hasBottomSpacing}>
			<div
				className={css({
					borderBottom: '1px solid rgba(226, 226, 226, 1)',
					marginLeft: '-space.20',
					marginRight: '-space.20',
				})}
			/>
		</Conditional>
	</>
);

export const ReserveNowPaymentSection = ({
	isReserveNowPayLaterSelected,
	isReserveNowPayLaterDisabled,
	onRadioButtonToggle,
}: {
	isReserveNowPayLaterSelected: boolean;
	isReserveNowPayLaterDisabled: boolean;
	onRadioButtonToggle: (state: boolean) => void;
}) => {
	const { isReserveNowPayLaterFlowEnabled, getAmendableDateAndTime } =
		useRnpl();
	const { priceAsString } = useBreakupContext();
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
				Section: 'RNPL Option Selection',
			});
		}
	}, [isInView]);

	if (!isReserveNowPayLaterFlowEnabled) {
		return null;
	}

	const { amendableDate, amendableTime } = getAmendableDateAndTime() ?? {};

	const onPaymentOptionSelected = (state: boolean) => {
		trackEvent({
			eventName: 'RNPL Option Selected',
			Option: state ? 'RNPL' : 'Pay Now',
		});
		onRadioButtonToggle(state);
	};

	return (
		<div
			className={css({
				display: 'flex',
				flexDirection: 'column',
				marginTop: 'space.80',
				gap: 'space.32',
			})}
			ref={containerRef}
		>
			<Heading>{strings.RESERVE_NOW_PAY_LATER.WHEN_TO_PAY}</Heading>
			<div
				className={css({
					padding: 'space.20',
					borderRadius: 16,
					border: '1px solid rgba(226, 226, 226, 1)',
					display: 'flex',
					flexDirection: 'column',
				})}
			>
				<PaymentMethod
					isSelected={!isReserveNowPayLaterSelected}
					title={strings.RESERVE_NOW_PAY_LATER.PAY_NOW}
					desc={strings.formatString(
						strings.CANCELLATION_POLICY.CANCELLABLE_UNTIL_TIME,
						amendableTime ?? '',
						amendableDate ?? '',
					)}
					hasBottomSpacing
					onRadioButtonToggle={() => onPaymentOptionSelected(false)}
					paymentName='Pay now'
				/>
				<PaymentMethod
					isSelected={isReserveNowPayLaterSelected}
					title={
						<div
							className={css({
								display: 'flex',
								gap: 'space.4',
								alignItems: 'center',
							})}
						>
							<div>
								{
									strings.RESERVE_NOW_PAY_LATER
										.BOOK_NOW_PAY_LATER
								}
							</div>
							<div>
								{isReserveNowPayLaterDisabled ? (
									<DisabledWallet />
								) : (
									<WalletSmall />
								)}
							</div>
						</div>
					}
					desc={strings.formatString(
						strings.RESERVE_NOW_PAY_LATER.RESERVE_NOW_DESC,
						priceAsString,
						amendableTime,
						amendableDate,
					)}
					onRadioButtonToggle={() => {
						if (!isReserveNowPayLaterDisabled) {
							onPaymentOptionSelected(true);
						}
					}}
					paymentName='Book now pay later'
					disabled={isReserveNowPayLaterDisabled}
				/>
			</div>
		</div>
	);
};
