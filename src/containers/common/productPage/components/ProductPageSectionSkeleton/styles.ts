import { css } from '@headout/pixie/css';

export const sectionSkeletonStyles = css({
	width: '100%',
	maxWidth: '[75rem]',
	minWidth: '[62.5rem]',
	marginX: 'auto',
	display: 'flex',
	flexDirection: 'column',
	gap: '[1rem]',
	_mobile: {
		minWidth: 'unset',
		paddingX: '[1rem]',
	},
});

export const headingSkeletonStyles = css({
	display: 'flex',
});

export const contentSkeletonStyles = css({
	display: 'flex',
	flexWrap: 'nowrap',
	gap: '[1rem]',
	overflow: 'hidden',
});

export const hideOnMobileStyles = css({
	_mobile: {
		display: 'none',
	},
});
