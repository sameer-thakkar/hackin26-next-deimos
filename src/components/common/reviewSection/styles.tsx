import { sva } from '@headout/pixie/css';

export const reviewSectionStylesRecipe = sva({
	slots: ['root', 'headingContainer', 'heading'],
	base: {
		root: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.24',
			marginBottom: 'space.32',
			marginTop: 'space.64',

			'@media (min-width: 768px)': {
				maxWidth: '[75rem]',
				minWidth: '[62.5rem]',
				margin: '[72px auto 0]',
			},

			'@media (max-width: 768px)': {
				width: ['100vw'],
				padding: '0 token(spacing.space.16)',
				overflow: 'hidden',
			},
		},
		headingContainer: {
			display: 'flex',
			alignItems: 'center',
			gap: 'space.8',

			'@media (max-width: 768px)': {
				justifyContent: 'space-between',
				width: '100%',
			},
		},
		heading: {
			maxWidth: 'calc(100% - 40px)',
		},
	},
});
