import { css } from '@headout/pixie/css';

import {
	LikelyToSellOutIcon,
	TicketsLeftIcon,
} from 'Assets/svg/scarcityBoosters';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import type { BoosterType } from './interface';

const wrapperStyles = css({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	height: '42px',
	paddingX: 'space.16',
	paddingTop: 'space.6',
	paddingBottom: 'space.16',
	gap: 'space.6',
	textStyle: 'para.small',
	color: 'core.candy.800',
	background:
		'linear-gradient(180deg, #FFF2F8 0%, rgba(255, 242, 248, 0) 100%)',
	'& svg': {
		marginTop: 'space.2',
		height: '16px',
		width: '16px',
	},
	position: 'absolute',
	width: '100vw',
	left: 0,
	top: '71px',
});

export const SwipesheetLevelBooster = ({
	boosterType = 'likelyToSellOut',
	ticketCount,
}: BoosterType) => {
	const intl = useIntlAdapter();
	return (
		<div className={wrapperStyles}>
			{boosterType === 'likelyToSellOut' ? (
				<>
					<LikelyToSellOutIcon />
					{intl.t(
						'SCARCITY_BOOSTERS.LIKELY_TO_SELL_OUT.SELLING_OUT_FAST',
					)}
				</>
			) : (
				<>
					<TicketsLeftIcon />
					{intl.formatMessage(
						'SCARCITY_BOOSTERS.TICKETS_LEFT.X_TICKETS_LEFT_GET_YOURS',
						// @ts-ignore-next-line. To be fixed by the code owner
						ticketCount,
					)}
				</>
			)}
		</div>
	);
};
