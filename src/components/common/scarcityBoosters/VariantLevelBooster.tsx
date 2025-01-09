import { css } from '@headout/pixie/css';

import {
	LikelyToSellOutIcon,
	TicketsLeftIcon,
} from 'Assets/svg/scarcityBoosters';

import { strings } from 'Constants/strings';

import Conditional from '../conditional';

import type { BoosterType } from './interface';

const wrapperStyles = css({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	justifyContent: 'center',
	width: 'max-content',
	gap: 'space.6',
	paddingX: 'space.8',
	paddingTop: '3px',
	paddingBottom: '5px',
	borderRadius: 'radius.4',
	backgroundColor: 'core.candy.100',
	textStyle: 'Semantics/UI Label/Small (Heavy)',
	color: 'core.candy.800',
	shadow: '0px -1px 0px 0px #5700281A inset',
	'@media (max-width: 768px)': {
		'& svg': {
			height: '16px',
			width: '16px',
		},
	},
});

export const VariantLevelBooster = ({
	boosterType = 'likelyToSellOut',
	ticketCount,
	showIcon,
}: BoosterType & { showIcon?: boolean }) => {
	return (
		<div className={`${wrapperStyles} variant-level-booster`}>
			{boosterType === 'likelyToSellOut' ? (
				<>
					<Conditional if={showIcon}>
						<LikelyToSellOutIcon />
					</Conditional>
					{
						strings.SCARCITY_BOOSTERS.LIKELY_TO_SELL_OUT
							.SELLING_OUT_FAST
					}
				</>
			) : (
				<>
					<Conditional if={showIcon}>
						<TicketsLeftIcon />
					</Conditional>
					{strings.formatString(
						ticketCount && ticketCount > 1
							? strings.SCARCITY_BOOSTERS.TICKETS_LEFT
									.X_TICKETS_LEFT
							: strings.SCARCITY_BOOSTERS.TICKETS_LEFT
									.X_TICKETS_LEFT_SINGULAR,
						ticketCount,
					)}
				</>
			)}
		</div>
	);
};
