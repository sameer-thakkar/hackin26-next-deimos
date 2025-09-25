import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { css } from '@headout/pixie/css';

import {
	FormFieldsLayout,
	HeadingSmall,
} from 'Containers/mobile/customFields.style';

import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';
import { BnplTermsLink } from 'Components/desktop/reserveNowPayLater/bnplTermsModal';
import { PaymentMethod } from 'Components/desktop/reserveNowPayLater/reserveNowPaymentSection';

import { DisabledWallet, WalletSmall } from 'Assets/svg/rnpl';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';
import { useRnplPGResolution } from 'Hooks/reserveNowPayLater/useRnplPGResolution';
import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';

import { setReserveNowPayLater } from 'Actions/booking';

import { strings } from 'Constants/strings';

const Layout = styled(FormFieldsLayout)`
	gap: 24px;
`;

const paymentLayout = css({
	padding: 'space.12',
	border: '1px solid rgba(226, 226, 226, 1)',
	borderRadius: 12,
	gap: 'space.12',
	display: 'flex',
	flexDirection: 'column',
});

export const PaymentSection = ({
	isReserveNowPayLaterSelected,
	isReserveNowPayLaterDisabled,
}: {
	isReserveNowPayLaterSelected: boolean;
	isReserveNowPayLaterDisabled: boolean;
}) => {
	const dispatch = useDispatch();
	const {
		isReserveNowPayLaterFlowEnabled,
		getAmendableDateAndTime,
		getChargedOnDate,
		tourgroupId,
	} = useRnpl();
	const { priceAsString } = useBreakupContext();
	const containerRef = useRef<HTMLDivElement | null>(null);
	const isRnplFlowEnabled = isReserveNowPayLaterFlowEnabled();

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
				Section: 'BNPL Option Selection',
			});
		}
	}, [isInView]);

	const { handlePaymentGatewayResolution } = useRnplPGResolution();

	if (!isRnplFlowEnabled) {
		return null;
	}

	const { amendableDate, amendableTime } = getAmendableDateAndTime() ?? {};
	const { chargeDate, chargeTime } = getChargedOnDate(tourgroupId, true);

	const onPaymentOptionSelected = (state: boolean) => {
		trackEvent({
			eventName: 'BNPL Option Selected',
			Option: state ? 'BNPL' : 'Pay Now',
		});
		handlePaymentGatewayResolution(state);
		dispatch(
			setReserveNowPayLater({
				id: tourgroupId,
				isReserveNowPayLaterSelected: state,
			}),
		);
	};

	return (
		<Layout ref={containerRef}>
			<HeadingSmall data-qa-marker='rnpl-payment-checkout-section-heading'>
				{strings.RESERVE_NOW_PAY_LATER.WHEN_TO_PAY}
			</HeadingSmall>
			<div className={paymentLayout}>
				<PaymentMethod
					isSelected={!isReserveNowPayLaterSelected}
					title={strings.RESERVE_NOW_PAY_LATER.PAY_NOW}
					desc={strings.formatString(
						strings.CANCELLATION_POLICY.CANCELLABLE_UNTIL_TIME,
						amendableDate ?? '',
						amendableTime ?? '',
					)}
					hasBottomSpacing
					isMobile
					onRadioButtonToggle={() => onPaymentOptionSelected(false)}
					paymentName='Pay now'
				/>
				<PaymentMethod
					isMobile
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
						chargeDate,
						chargeTime,
						amendableDate,
						amendableTime,
					)}
					descCta={<BnplTermsLink />}
					onRadioButtonToggle={() => {
						if (!isReserveNowPayLaterDisabled) {
							onPaymentOptionSelected(true);
						}
					}}
					paymentName='Book now pay later'
					disabled={isReserveNowPayLaterDisabled}
				/>
			</div>
		</Layout>
	);
};
