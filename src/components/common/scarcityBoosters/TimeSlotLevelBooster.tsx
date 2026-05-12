import { css } from '@headout/pixie/css';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import type { BoosterType } from './interface';

const wrapperStyles = css({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	justifyContent: 'center',
	width: 'max-content',
	paddingRight: '0',
	paddingY: 'space.4',
	paddingLeft: '12px',
	backgroundColor: 'core.candy.100',
	textStyle: 'ui.label.extraSmall',
	color: 'core.candy.800',
	position: 'relative',
	height: '20px',
});

const isActiveWrapperStyles = css({
	backgroundColor: '#fff',
	color: 'core.purps.700',
});

export const TimeSlotLevelBooster = ({
	boosterType = 'likelyToSellOut',
	ticketCount,
	isActive = false,
}: BoosterType & { isActive?: boolean }) => {
	const intl = useIntlAdapter();
	return (
		<div
			className={css({
				display: 'flex',
				flexDirection: 'row',
				height: '20px',
				marginLeft: '-space.12',
				marginBottom: '-space.12',
				position: 'relative',
			})}
		>
			<svg
				width='6'
				height='20'
				viewBox='0 0 6 20'
				fill='none'
				xmlns='http://www.w3.org/2000/svg'
				className={css({
					transform: 'scaleY(1.1)',
					position: 'absolute',
					bottom: '2px',
				})}
			>
				<path
					d='M6 24H0V0C0 0 1.85365 0 2.89984 1.19565C3.94603 2.3913 5.45743 3.07713 6 3.07713V24Z'
					fill={isActive ? '#fff' : '#FFF2F8'}
				/>
			</svg>

			<div
				className={
					wrapperStyles +
					' ' +
					(isActive ? isActiveWrapperStyles : '')
				}
			>
				{boosterType === 'likelyToSellOut'
					? intl.t(
							'SCARCITY_BOOSTERS.LIKELY_TO_SELL_OUT.SELLING_OUT_FAST',
					  )
					: intl.formatMessage(
							'SCARCITY_BOOSTERS.TICKETS_LEFT.X_TICKETS_LEFT',
							// @ts-ignore-next-line. To be fixed by the code owner
							ticketCount,
					  )}
			</div>
			<svg
				width='25'
				height='20'
				viewBox='0 0 25 20'
				fill='none'
				xmlns='http://www.w3.org/2000/svg'
			>
				<path
					d='M25 24H0V0C3.17573 0 6.19514 1.65392 8.27566 4.53308L18.3953 18.5374C20.1058 20.9045 22.2729 22.7333 24.7077 23.8642L25 24Z'
					fill={isActive ? '#fff' : '#FFF2F8'}
				/>
			</svg>
		</div>
	);
};
