import { sva } from '@headout/pixie/css';

export const highlightsSectionStyles = sva({
	slots: ['root'],
	base: {
		root: {
			width: '[100%]',
		},
	},
});
