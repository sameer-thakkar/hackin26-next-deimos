import { css } from '@headout/pixie/css';

import { LikelyToSellOutIconBoosterBackground } from 'Assets/svg/scarcityBoosters';

import { strings } from 'Constants/strings';

const wrapperStyles = css({
	display: 'flex',
	flexDirection: 'column',
	justifyContent: 'center',
	position: 'relative',
	padding: 'space.16',
	width: '24rem',
	backgroundColor: '#FFF2F880',
	borderRadius: 'radius.12',
	textStyle: 'Semantics/UI Label/Regular',
	color: 'core.candy.800',
	overflow: 'hidden',
	marginTop: 'space.24',
	'& svg': {
		position: 'absolute',
		right: '-2px',
		bottom: '-18px',
		opacity: '1',
	},
	'@media (max-width: 768px)': {
		textStyle: 'Semantics/UI Label/Regular (Heavy)',
		borderRadius: 'radius.0',
		width: '100vw',
		background:
			'linear-gradient(0deg, rgba(255, 242, 248, 0) 0%, #FFF2F8 100%)',
		'& svg': {
			right: '-20px',
			bottom: '2px',
			top: 'auto',
		},
		marginTop: '0',
	},
	'@media (min-width: 768px)': {
		'& svg': {
			width: '62px',
			height: '58px',
		},
	},
});

const headerStyles = css({
	textStyle: 'Semantics/UI Label/Large (Heavy)',
	color: 'core.candy.800',
	'@media (max-width: 768px)': {
		textStyle: 'Semantics/UI Label/Medium (Heavy)',
	},
});

export const CheckoutLikelyToSellBooster = () => {
	return (
		<div className={wrapperStyles}>
			<LikelyToSellOutIconBoosterBackground />
			{
				strings.SCARCITY_BOOSTERS.LIKELY_TO_SELL_OUT
					.THESE_TICKETS_ARE_SELLING_OUT_FAST
			}
		</div>
	);
};
