import { css, cva } from '@headout/pixie/css';

export const logoWrapper = css({
	display: 'flex',
	columnGap: '0.625rem',
	alignItems: 'center',
	'& picture': { display: 'flex', width: 'max-content' },
});

export const logoImage = cva({
	base: {
		width: '9.5625rem',
	},
	variants: {
		shouldUnsetWidth: {
			true: {
				width: 'revert-layer',
			},
		},
		whitelabelLogoNotPoweredBy: {
			true: {
				width: '9.5625rem',
			},
			false: {},
		},
		poweredByHeadout: {
			true: { height: '2rem', width: 'auto' },
			false: {},
		},
		whitewash: {
			true: {
				filter: 'brightness(0) invert(1) !important',
			},
			false: {},
		},
	},
});
