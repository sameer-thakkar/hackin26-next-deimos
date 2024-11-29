import { css } from '@headout/pixie/css';

import {
	LikelyToSellOutIconBoosterBackground,
	TicketsLeftIconBoosterBackground,
} from 'Assets/svg/scarcityBoosters';

import PlatformUtils from 'Utils/platformUtils';

import { strings } from 'Constants/strings';

import Conditional from '../conditional';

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
	'& svg': {
		position: 'absolute',
		right: '-16px',
		top: '-22px',
		opacity: '1',
		'&.background': {
			width: '111px',
			height: '74px',
		},
		'&.underline': {
			bottom: '0',
			top: 'auto',
			left: '1rem',
			width: '7.1875rem',
		},
	},
	marginTop: 'space.24',

	'@media (max-width: 768px)': {
		textStyle: 'Semantics/UI Label/Regular (Heavy)',
		borderRadius: 'radius.0',
		width: '100vw',
		background:
			'linear-gradient(0deg, rgba(255, 242, 248, 0) 0%, #FFF2F8 100%)',
		marginTop: '0',
		'& svg': {
			'&.background': {
				top: '-24px',
				width: '111px',
				height: '74px',
			},
			'&.underline': {
				left: '1.5rem',
				width: '5.625rem',
				bottom: '5px',
			},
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

export const CheckoutTicketsLeftBooster = ({
	ticketCount,
}: {
	ticketCount: number;
}) => {
	const isMobile = !PlatformUtils.isDesktop();
	return (
		<div className={wrapperStyles}>
			<TicketsLeftIconBoosterBackground className='background' />
			{isMobile
				? strings.formatString(
						strings.SCARCITY_BOOSTERS.TICKETS_LEFT
							.X_TICKETS_LEFT_GET_YOURS,
						ticketCount,
				  )
				: strings.SCARCITY_BOOSTERS.LIKELY_TO_SELL_OUT
						.CONFIRM_YOUR_TICKETS}
		</div>
	);
};
