import { sva } from '@headout/pixie/css';

export const pageSectionOverrideStyles = sva({
	slots: ['content', 'root'],
	base: {
		content: {
			_mobile: {
				marginX: '[0]',
			},
		},
		root: {
			display: 'flex',
			flexDirection: 'column',
			maxWidth: '[75rem]',
			minWidth: '[62.5rem]',
			marginY: '[0]',
			marginX: 'auto',
			paddingY: '[0]',
			gap: '[0!]',
			marginBottom: '[0!]',

			_mobile: {
				maxWidth: '[100vw]',
				minWidth: 'unset',
				marginX: '[0]',
			},
		},
	},
});
