import { sva } from '@headout/pixie/css';

export const singleTimeSingleVariantCardRecipe = sva({
	slots: [
		'cardWrapper',
		'cardHead',
		'availabilityText',
		'timeText',
		'cardBody',
		'variantBooster',
	],
	base: {
		cardWrapper: {
			position: 'relative',
			border: '1px solid token(colors.core.grey.200)',
			borderRadius: 'token(spacing.space.12)',
			background: 'token(colors.core.grey.100)',
			display: 'flex',
			flexDirection: 'column',
			alignContent: 'start',
			maxWidth: '[49.5rem]',
			'@media (max-width: 768px)': {
				maxWidth: 'unset',
				margin: '0 token(spacing.space.16)',
			},
		},
		cardHead: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'token(spacing.space.8)',
			height: '100%',
			background: 'token(colors.core.primary.white)',
			padding: 'token(spacing.space.24)',
			borderRadius: 'token(spacing.space.12)',
			outline: '1px solid token(colors.core.grey.200)',
			position: 'relative',
		},
		variantBooster: {
			position: 'absolute',
			top: '-space.12',
		},
		availabilityText: {
			textStyle: 'ui.label.medium.heavy',
		},
		timeText: {
			textStyle: 'heading.regular',
		},
		cardBody: {
			padding:
				'token(spacing.space.8) token(spacing.space.16) token(spacing.space.16)', // fallback to [0.25rem 1rem 1rem]
			'@media (max-width: 768px)': {
				padding:
					'token(spacing.space.8) token(spacing.space.12) token(spacing.space.20)',
			},
		},
	},
});

export const styles = singleTimeSingleVariantCardRecipe();
