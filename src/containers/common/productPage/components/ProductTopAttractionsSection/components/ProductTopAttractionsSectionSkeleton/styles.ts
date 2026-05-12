import { css, cva } from '@headout/pixie/css';

export const backgroundStyles = cva({
	base: {
		width: '100%',
		background: 'core.grey.50',
		_mobile: {
			marginTop: 'space.24',
		},
	},
	variants: {
		hasTransparentBackground: {
			true: {
				background: 'transparent',
			},
		},
	},
});

export const sectionStyles = css.raw({
	paddingTop: '[2.625rem]',
	paddingBottom: 'space.20',
	_mobile: {
		paddingTop: 'space.32',
		paddingBottom: 'space.12',
		paddingX: '[0]',
	},
});

export const contentStyles = css.raw({
	gap: 'space.16',
});

export const cardStyles = css({
	flex: '0 0 auto',
});
