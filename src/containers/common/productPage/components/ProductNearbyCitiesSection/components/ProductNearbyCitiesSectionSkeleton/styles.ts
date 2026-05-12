import { css, cva } from '@headout/pixie/css';

export const sectionStyles = css.raw({
	marginTop: '[4.5rem]',
	_mobile: {
		marginTop: '[3rem]',
	},
});

export const contentStyles = css.raw({
	gap: '[1rem]',
});

export const cardStyles = cva({
	base: {
		flex: '0 0 auto',
		display: 'flex',
		flexDirection: 'column',
	},
	variants: {
		isMobile: {
			true: {
				width: '[8.75rem]',
			},
			false: {
				width: '[11.25rem]',
			},
		},
	},
});

export const imageStyles = cva({
	base: {
		flex: '0 0 auto',
	},
	variants: {
		isMobile: {
			true: {
				width: '[8.75rem]',
				height: '[8.75rem]',
				marginBottom: '[0.5rem]',
			},
			false: {
				width: '[11.25rem]',
				height: '[11.25rem]',
				marginBottom: '[0.5rem]',
			},
		},
	},
});

export const cardContentStyles = cva({
	base: {
		display: 'flex',
		flexDirection: 'column',
		gap: '[0.25rem]',
	},
	variants: {
		isMobile: {
			true: {
				width: '100%',
			},
			false: {
				width: '100%',
			},
		},
	},
});

export const lineStyles = css({
	maxWidth: '100%',
});
