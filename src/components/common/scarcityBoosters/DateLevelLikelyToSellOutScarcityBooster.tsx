import { css } from '@headout/pixie/css';

import { LikelyToSellOutIcon } from 'Assets/svg/scarcityBoosters';

import { strings } from 'Constants/strings';

import { BoosterType } from './interface';

const wrapperStyles = css({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	padding: 'space.8',
	gap: 'space.8',
	backgroundColor: 'core.candy.100',
	borderRadius: 'radius.8',
	textStyle: 'Semantics/Para/Regular',
	color: 'semantic.text.grey.2',
	'& svg': {
		marginTop: 'space.2',
	},
	marginTop: '-space.16',
	marginBottom: '-14px',
	'@media (max-width: 768px)': {
		gap: 'space.6',
		paddingX: 'space.8',
		paddingY: 'space.6',
		textStyle: 'Semantics/Para/Small',
		marginX: 'space.16',
		marginBottom: '-space.8',
		marginTop: 'space.2',
		alignItems: 'flex-start',
		justifyContent: 'flex-start',
		'& svg': {
			marginTop: '0',
		},
	},
});

export const DateLevelLikelyToSellOutScarcityBooster = () => {
	return (
		<div className={wrapperStyles}>
			<LikelyToSellOutIcon />
			{strings.SCARCITY_BOOSTERS.LIKELY_TO_SELL_OUT.DATE_LEVEL}
		</div>
	);
};
