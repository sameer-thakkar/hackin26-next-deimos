import { css, sva } from '@headout/pixie/css';

export const nearbyCitiesSectionPlaceholderStyle = css({
	minHeight: '[22rem]',
});

export const pageSectionOverrideStyles = sva({
	slots: ['root'],
	base: {
		root: {
			maxWidth: '[75rem]',
			minWidth: '[62.5rem]',
			marginX: 'auto',
			gap: '[28px]',

			_mobile: {
				maxWidth: '[100vw]',
				minWidth: 'unset',
				marginX: '[0]',
				gap: 'space.24',
			},
		},
	},
}).raw();

export const pageSectionHeadingRightElementStyles = sva({
	slots: ['root'],
	base: {
		root: {
			display: 'flex',
			flexDirection: 'row',
			alignItems: 'center',
		},
	},
});
