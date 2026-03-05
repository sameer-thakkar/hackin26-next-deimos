import { css } from '@headout/pixie/css';

export const sectionWrapper = css({
	position: 'relative',
	overflow: 'hidden',
	zIndex: '[0]',
	width: '100%',
	background:
		'linear-gradient(175.92deg, rgba(255, 255, 255, 0.44) 22.35%, rgba(219, 255, 218, 0.44) 53.35%, rgba(255, 255, 255, 0.44) 86.8%)',
});

export const sectionContainer = css({
	maxWidth: '[75rem]',
	minWidth: '[62.5rem]',
	marginInline: 'auto',
	paddingTop: 'space.32',
	display: 'flex',
	flexDirection: 'column',
	width: '100%',
});

const backgroundSvgBase = css.raw({
	position: 'absolute',
	top: '[50%]',
	transform: '[translateY(-50%)]',
	zIndex: '[0]',
	pointerEvents: 'none',
	userSelect: 'none',
});

export const backgroundLeft = css({
	...backgroundSvgBase,
	left: 0,
});

export const backgroundRight = css({
	...backgroundSvgBase,
	right: 0,
});

export const contentWrapper = css({
	position: 'relative',
	zIndex: '[1]',
});
