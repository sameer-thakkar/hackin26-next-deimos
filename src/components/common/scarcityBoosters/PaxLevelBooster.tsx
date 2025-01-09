import { css } from '@headout/pixie/css';

import {
	LikelyToSellOutIcon,
	TicketsLeftIcon,
} from 'Assets/svg/scarcityBoosters';

import { strings } from 'Constants/strings';

import Conditional from '../conditional';

import { BoosterType } from './interface';

const wrapperStyles = css({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	justifyContent: 'center',
	width: 'max-content',
	gap: 'space.6',
	textStyle: 'Semantics/UI Label/Regular',
	color: 'core.candy.800',
	'& svg': {
		marginTop: '1px',
	},
	'@media (max-width: 768px)': {
		'& svg': {
			height: '16px',
			width: '16px',
		},
	},
});

const individualInventoryStyles = css({
	textStyle: 'Semantics/UI Label/Small (Heavy)',
	fontWeight: 'font.weight.400',
	'@media (max-width: 768px)': {
		textStyle: 'Semantics/UI Label/Small',
		marginTop: 'space.4',
	},
});

export const PaxLevelBooster = ({
	sharedInventory = false,
	ticketCount,
}: {
	ticketCount: number;
	sharedInventory: boolean;
}) => {
	return (
		<div
			className={`${wrapperStyles} variant-level-booster ${
				!sharedInventory ? individualInventoryStyles : ''
			}`}
		>
			<TicketsLeftIcon />
			{strings.formatString(
				sharedInventory
					? strings.SCARCITY_BOOSTERS.TICKETS_LEFT
							.X_TICKETS_LEFT_GET_YOURS
					: ticketCount > 1
					? strings.SCARCITY_BOOSTERS.TICKETS_LEFT.X_TICKETS_LEFT
					: strings.SCARCITY_BOOSTERS.TICKETS_LEFT
							.X_TICKETS_LEFT_SINGULAR,
				ticketCount,
			)}
		</div>
	);
};
