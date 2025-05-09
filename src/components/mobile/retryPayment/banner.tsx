import { Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { ExclamationMarkTilted } from 'Assets/svg/paymentRetry';

import { strings } from 'Constants/strings';

const banner = css({
	background: '#FFF8E5',
	paddingTop: 'space.12',
	paddingLeft: 'space.16',
	position: 'relative',
});

const layer = css({
	position: 'absolute',
	width: '100%',
	height: '100%',
	top: 0,
	left: 0,
	background:
		'linear-gradient(0deg, #FFF 0%, rgba(255, 255, 255, 0.00) 100%)',
	zIndex: 2,
});

const bannerOverlay = css({
	position: 'absolute',
	right: 0,
	top: '-22px',
	zIndex: 1,
});

const bannerDetails = css({
	display: 'flex',
	gap: 'space.2',
	flexDirection: 'column',
	width: '80%',
	zIndex: 3,
	position: 'relative',
});

export const Banner = ({ errorMessage }: { errorMessage?: string }) => {
	return (
		<div className={banner}>
			<div className={bannerOverlay}>
				<ExclamationMarkTilted />
			</div>
			<div className={bannerDetails}>
				<Text textStyle='Semantics/Heading/Small' color='#9F6B00'>
					{strings.RETRY_PAYMENT.PAYMENT_FAILED}
				</Text>
				<Text textStyle='Semantics/Para/Small' color='#222222'>
					{errorMessage ?? strings.RETRY_PAYMENT.PAYMENT_FAILED_DESC}
				</Text>
			</div>
			<div className={layer} />
		</div>
	);
};
