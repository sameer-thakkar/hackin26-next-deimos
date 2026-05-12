import { css } from '@headout/pixie/css';

import { TicketsLeftIcon } from 'Assets/svg/scarcityBoosters';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

const wrapperStyles = css({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	justifyContent: 'center',
	width: 'max-content',
	gap: 'space.6',
	textStyle: 'ui.label.regular',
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
	textStyle: 'ui.label.small.heavy',
	fontWeight: 'font.weight.400',
	'@media (max-width: 768px)': {
		textStyle: 'ui.label.small',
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
	const intl = useIntlAdapter();
	return (
		<div
			className={`${wrapperStyles} variant-level-booster ${
				!sharedInventory ? individualInventoryStyles : ''
			}`}
		>
			<TicketsLeftIcon />
			{sharedInventory
				? intl.formatMessage(
						'SCARCITY_BOOSTERS.TICKETS_LEFT.X_TICKETS_LEFT_GET_YOURS',
						ticketCount,
				  )
				: ticketCount > 1
				? intl.formatMessage(
						'SCARCITY_BOOSTERS.TICKETS_LEFT.X_TICKETS_LEFT',
						ticketCount,
				  )
				: intl.formatMessage(
						'SCARCITY_BOOSTERS.TICKETS_LEFT.X_TICKETS_LEFT_SINGULAR',
						ticketCount,
				  )}
		</div>
	);
};
