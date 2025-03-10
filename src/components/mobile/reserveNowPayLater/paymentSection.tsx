import { useEffect, useRef } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { css } from '@headout/pixie/css';

import {
	FormFieldsLayout,
	HeadingSmall,
} from 'Containers/mobile/customFields.style';

import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';
import { PaymentMethod } from 'Components/desktop/reserveNowPayLater/reserveNowPaymentSection';

import { DisabledWallet, WalletSmall } from 'Assets/svg/rnpl';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';
import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';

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
		<Layout ref={containerRef}>
			<HeadingSmall>
				{strings.RESERVE_NOW_PAY_LATER.WHEN_TO_PAY}
			</HeadingSmall>
			<div className={paymentLayout}>
				<PaymentMethod
					isSelected={!isReserveNowPayLaterSelected}
					title={strings.RESERVE_NOW_PAY_LATER.PAY_NOW}
					desc={strings.formatString(
						strings.CANCELLATION_POLICY.CANCELLABLE_UNTIL_TIME,
						amendableTime ?? '',
						amendableDate ?? '',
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
		</Layout>
	);
};
