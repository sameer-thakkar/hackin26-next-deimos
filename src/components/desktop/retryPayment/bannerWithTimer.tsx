import { Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { useTimer } from 'Components/mobile/retryPayment/hooks/useTimer';
import { TimerNumber } from 'Components/mobile/retryPayment/timerNumber';

import { ExclamationMarkSmall } from 'Assets/svg/paymentRetry';

import { strings } from 'Constants/strings';

const layout = css({
	display: 'flex',
	flexDirection: 'column',
	border: '1px solid #FFF2CC',
	borderRadius: '12px',
	overflow: 'hidden',
});

const bannerLayout = css({
	display: 'flex',
	justifyContent: 'space-between',
	padding: 'space.16',
	backgroundColor: '#FFF8E5',
});

const headingLayout = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.4',
	width: '70%',
});

const headingTextLayout = css({
	display: 'flex',
	gap: '6px',
	alignItems: 'center',
});

const bookingIdTypography = css({
	textStyle: 'Semantics/Para/Small',
	color: '#444444',
	textAlign: 'center',

	'& strong': {
		textStyle: 'Semantics/UI Label/Small (Heavy)',
	},
});

const timerLayout = css({
	paddingTop: 'space.12',
	paddingBottom: 'space.12',
	paddingLeft: 'space.16',
	paddingRight: 'space.16',
	display: 'flex',
	gap: 'space.12',
	backgroundColor: '#fffcf5',
	alignItems: 'center',
});

const timerClockLayout = css({
	display: 'flex',
	justifyContent: 'center',
	alignItems: 'center',
	gap: '2px',
});

const Banner = ({
	bookingId,
	errorMessage,
}: {
	bookingId: string;
	errorMessage?: string;
}) => {
	return (
		<div className={bannerLayout}>
			<div className={headingLayout}>
				<div className={headingTextLayout}>
					<div>
						<ExclamationMarkSmall />
					</div>
					<Text textStyle='Semantics/Heading/Small' color='#9F6B00'>
						{strings.RETRY_PAYMENT.PAYMENT_FAILED}
					</Text>
				</div>
				<Text textStyle='Semantics/Para/Regular' color='#444444'>
					{errorMessage ?? strings.RETRY_PAYMENT.PAYMENT_FAILED_DESC}
				</Text>
			</div>
			<div className={bookingIdTypography}>
				{strings.formatString(
					strings.RETRY_PAYMENT.HEADER_TITLE,
					<strong>{bookingId}</strong>,
				)}
			</div>
		</div>
	);
};

const Timer = () => {
	const { minutes, seconds } = useTimer();
	return (
		<div className={timerLayout}>
			<Text
				textStyle='Semantics/UI Label/Regular (Heavy)'
				color='#9F6B00'
			>
				{strings.RETRY_PAYMENT.SPOT_RESERVED}
			</Text>
			<div className={timerClockLayout}>
				<TimerNumber time={minutes} isDesktop />
				<div>:</div>
				<TimerNumber time={seconds} isDesktop />
			</div>
		</div>
	);
};

export const BannerWithTimer = ({
	bookingId,
	errorMessage,
}: {
	bookingId: string;
	errorMessage?: string;
}) => {
	return (
		<div className={layout}>
			<Banner bookingId={bookingId} errorMessage={errorMessage} />
			<Timer />
		</div>
	);
};
