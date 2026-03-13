import { sva } from '@headout/pixie/css';

export const pageSectionOverrideStyles = sva({
	slots: ['root', 'headingContainer', 'content'],
	base: {
		root: {
			display: 'flex',
			flexDirection: 'column',
			maxWidth: '[75rem]',
			minWidth: '[62.5rem]',
			marginX: 'auto',
			paddingY: '[0]',
			gap: 'space.32',
			marginY: '[0!]',

			_mobile: {
				maxWidth: 'unset',
				width: '[calc(100% - token(spacing.space.32))]',
				minWidth: 'unset',
				marginX: 'space.16',
				gap: 'space.24',
			},
		},
		headingContainer: {
			_mobile: {
				marginX: '[0]',
			},
		},
		content: {
			_mobile: {
				marginX: '[0]',
			},
		},
	},
});
