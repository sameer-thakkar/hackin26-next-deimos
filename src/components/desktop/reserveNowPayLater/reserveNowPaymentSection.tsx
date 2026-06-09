import type { ReactElement, ReactNode } from 'react';
import { useEffect, useRef } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { RadioButton } from 'Components/common/radioButton';

import { DisabledWallet, WalletSmall } from 'Assets/svg/rnpl';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';
import { useRnplPGResolution } from 'Hooks/reserveNowPayLater/useRnplPGResolution';
import { useAppDispatch } from 'Hooks/useAppDispatch';
import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setReserveNowPayLater } from 'Actions/booking';

import TYPE_LABELS from 'Static/typography/labels';

import { useBreakupContext } from '../bookingItineraryCard/hooks/useBreakupContext';

import { BnplTermsLink } from './bnplTermsModal';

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

const PaymentDisplaySmall = styled(PaymentDisplayName)`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
`;

const container = (isRetryPage: boolean) =>
	css({
		display: 'flex',
		flexDirection: 'column',
		marginTop: isRetryPage ? 'space.32' : 'space.80',
		gap: 'space.32',
	});

const listing = css({
	padding: 'space.20',
	borderRadius: 16,
	border: '1px solid rgba(226, 226, 226, 1)',
	display: 'flex',
	flexDirection: 'column',
});

const radioButtonLayout = css({
	display: 'flex',
	alignItems: 'flex-start',
	gap: 'space.16',
	cursor: 'pointer',
});

const alignItemsStart = css({
	gap: 'space.8 !important',
});

const radioSVG = css({
	'& > svg': {
		height: '1.25rem',
		alignSelf: 'flex-start',
		display: 'inline',
	},
});

const descriptionContainer = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.4',
	alignItems: 'flex-start',
	marginTop: '-2px',
});

const descriptionStyle = css({
	textStyle: 'para.regular',
	color: 'rgba(68, 68, 68, 1)',
	textAlign: 'left',
});

const disabledDescription = css({
	color: 'rgba(136, 136, 136, 1) !important',
});

const paymentTitle = css({
	display: 'flex',
	gap: 'space.4',
	alignItems: 'center',
});

const space2 = css({
	gap: 'space.2 !important',
	marginTop: '0 !important',
});

const PaymentMethod = ({
	isSelected,
	title,
	desc,
	hasBottomSpacing,
	disabled = false,
	onRadioButtonToggle,
	paymentName,
	isMobile,
	descCta,
}: {
	isSelected: boolean;
	title: string | ReactElement;
	desc?: string;
	hasBottomSpacing?: boolean;
	disabled?: boolean;
	onRadioButtonToggle: () => void;
	paymentName: string;
	isMobile?: boolean;
	descCta?: ReactNode;
}) => {
	const spacingClassOnTheBasisOfProp = hasBottomSpacing
		? spacingBottom
		: spacingTop;
	const spacingClass = isMobile ? '' : spacingClassOnTheBasisOfProp;

	const DisplayName = isMobile ? PaymentDisplaySmall : PaymentDisplayName;

	return (
		<>
			<div
				onClick={onRadioButtonToggle}
				className={`${spacingClass} ${radioButtonLayout} ${
					isMobile ? alignItemsStart : ''
				}`}
				role='button'
				tabIndex={0}
				onKeyDown={e => {
					if (e.key === 'Enter' || e.key === ' ') {
						onRadioButtonToggle();
					}
				}}
			>
				<div
					data-qa-marker='rnpl-checkout-pay-now-radio-button'
					className={radioSVG}
				>
					<RadioButton
						paymentMethod={paymentName}
						disabled={disabled}
						isSelected={isSelected}
					/>
				</div>
				<div
					className={`${descriptionContainer} ${
						isMobile ? space2 : ''
					}`}
				>
					<DisplayName
						data-qa-marker='rnpl-checkout-pay-now-radio-button-title'
						$disabled={disabled}
					>
						{title}
					</DisplayName>
					<Conditional if={!!desc}>
						<div
							className={`${descriptionStyle} ${
								disabled ? disabledDescription : ''
							}`}
							data-qa-marker='rnpl-checkout-pay-now-radio-button-description'
						>
							{desc} {descCta}
						</div>
					</Conditional>
				</div>
			</div>
			<Conditional if={hasBottomSpacing}>
				<div
					className={css({
						borderBottom: '1px solid rgba(226, 226, 226, 1)',
						marginLeft: isMobile ? '-space.12' : '-space.20',
						marginRight: isMobile ? '-space.12' : '-space.20',
					})}
				/>
			</Conditional>
		</>
	);
};

export const ReserveNowPaymentSection = ({
	isReserveNowPayLaterSelected,
	isReserveNowPayLaterDisabled,
	isRetryPage = false,
}: {
	isReserveNowPayLaterSelected: boolean;
	isReserveNowPayLaterDisabled: boolean;
	isRetryPage?: boolean;
}) => {
	const intl = useIntlAdapter();
	const {
		tourgroupId,
		isReserveNowPayLaterFlowEnabled,
		getAmendableDateAndTime,
		getChargedOnDate,
	} = useRnpl();
	const dispatch = useAppDispatch();
	const { priceAsString } = useBreakupContext();
	const isRnplFlowEnabled = isReserveNowPayLaterFlowEnabled();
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
				Section: 'BNPL Option Selection',
			});
		}
	}, [isInView]);

	const { handlePaymentGatewayResolution } = useRnplPGResolution();

	if (!isRnplFlowEnabled) {
		return null;
	}

	const { amendableDate, amendableTime } = getAmendableDateAndTime() ?? {};
	const { chargeDate, chargeTime } = getChargedOnDate(undefined, true);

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
		<div className={container(isRetryPage)} ref={containerRef}>
			<Heading data-qa-marker='rnpl-payment-checkout-section-heading'>
				{intl.t('RESERVE_NOW_PAY_LATER.WHEN_TO_PAY')}
			</Heading>
			<div className={listing}>
				<PaymentMethod
					isSelected={!isReserveNowPayLaterSelected}
					title={intl.t('RESERVE_NOW_PAY_LATER.PAY_NOW')}
					desc={intl.formatMessage(
						'CANCELLATION_POLICY.CANCELLABLE_UNTIL_TIME',
						amendableDate ?? '',
						amendableTime ?? '',
					)}
					hasBottomSpacing
					onRadioButtonToggle={() => onPaymentOptionSelected(false)}
					paymentName='Pay now'
				/>
				<PaymentMethod
					isSelected={isReserveNowPayLaterSelected}
					title={
						<div className={paymentTitle}>
							<div>
								{intl.t(
									'RESERVE_NOW_PAY_LATER.BOOK_NOW_PAY_LATER',
								)}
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
					desc={intl.formatMessage(
						'RESERVE_NOW_PAY_LATER.RESERVE_NOW_DESC',
						priceAsString,
						chargeDate ?? '',
						chargeTime ?? '',
						amendableDate ?? '',
						amendableTime ?? '',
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
		</div>
	);
};
