import TextBlock from '@headout/aer/src/atoms/TextBlock';
import { css } from '@headout/pixie/css';

import {
	BoosterStar,
	HOExclusiveIcon,
	LikelyToSellOutIcon,
	TicketsLeftIcon,
} from 'Assets/svg/scarcityBoosters';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import Conditional from '../conditional';

import type { BoosterType } from './interface';

const wrapperStyles = css({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	justifyContent: 'center',
	width: 'max-content',
	gap: 'space.3',
	paddingX: 'space.8',
	paddingTop: '3px',
	paddingBottom: 'space.4',
	borderRadius: 'radius.4',
	backgroundColor: 'core.candy.100',
	textStyle: 'ui.label.small.heavy',
	color: 'core.candy.800',
	shadow: '0px -1px 0px 0px #5700281A inset',
});

const boosterIcon = css({
	'@media (max-width: 768px)': {
		height: '[16px]',
		width: '[16px]',
	},
});

const exclusiveBoosterText = css({
	textStyle: 'ui.label.small.heavy',
	height: '[16px]',
	lineHeight: '[14px]',
});

const exclusiveBoosterIcon = css({
	'@media (max-width: 768px)': {
		width: '[64px]',
		height: '[12px]',
	},
});

export const VariantLevelBooster = ({
	boosterType = 'likelyToSellOut',
	ticketCount,
	showIcon,
}: BoosterType & { showIcon?: boolean }) => {
	const intl = useIntlAdapter();
	return (
		<div className={`${wrapperStyles} variant-level-booster`}>
			{boosterType === 'likelyToSellOut' ? (
				<>
					<Conditional if={showIcon}>
						<LikelyToSellOutIcon className={boosterIcon} />
					</Conditional>
					{intl.t(
						'SCARCITY_BOOSTERS.LIKELY_TO_SELL_OUT.SELLING_OUT_FAST',
					)}
				</>
			) : boosterType === 'xTicketsLeft' ? (
				<>
					<Conditional if={showIcon}>
						<TicketsLeftIcon className={boosterIcon} />
					</Conditional>
					{ticketCount && ticketCount > 1
						? intl.formatMessage(
								'SCARCITY_BOOSTERS.TICKETS_LEFT.X_TICKETS_LEFT',
								ticketCount,
						  )
						: intl.formatMessage(
								'SCARCITY_BOOSTERS.TICKETS_LEFT.X_TICKETS_LEFT_SINGULAR',
								ticketCount ?? 0,
						  )}
				</>
			) : boosterType === 'HOExclusive' ? (
				<>
					<HOExclusiveIcon className={exclusiveBoosterIcon} />
					<BoosterStar />
					<TextBlock className={exclusiveBoosterText}>
						{intl.t('SCARCITY_BOOSTERS.FREE_GUIDED_TOUR.EXCLUSIVE')}
					</TextBlock>
				</>
			) : null}
		</div>
	);
};
