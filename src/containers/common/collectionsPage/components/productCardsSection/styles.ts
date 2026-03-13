import { sva } from '@headout/pixie/css';

export const productCardSectionStyles = sva({
	slots: ['root', 'productCardsContainer'],
	base: {
		root: {
			display: 'flex',
			flexDirection: 'column',
			width: '100%',
			maxWidth: '[75rem]',
			minWidth: '[62.5rem]',
			marginX: 'auto',
			marginY: 'space.48',

			_mobile: {
				maxWidth: '100%',
				minWidth: '0',
				marginTop: '[0]',
			},
		},
		productCardsContainer: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.48',
			_mobile: {
				gap: 'space.24',
			},
		},
	},
});
