import { css, sva } from '@headout/pixie/css';

export const downloadAppSectionRecipe = sva({
	slots: ['container', 'phoneWrapper', 'appDetails'],
	base: {
		container: {
			display: 'flex',
			justifyContent: 'space-between',
			alignItems: 'center',
			minWidth: '70rem',
			maxWidth: '75rem',
			margin: '0 auto',
			overflow: 'hidden',
		},
		phoneWrapper: {
			'& img': {
				objectFit: 'cover',
			},
		},
		appDetails: {
			display: 'flex',
			flexDirection: 'column',
			justifyContent: 'center',
		},
	},
	variants: {
		isMid: {
			true: {
				container: {
					height: '21.625rem',
					background: 'core.purps.10',
					borderRadius: '0.75rem',
				},
				phoneWrapper: {
					'& img': {
						background: 'core.purps.10',
					},
				},
				appDetails: {
					marginTop: '0',
					padding: '4rem 4.875rem 5.25rem',
				},
			},
			false: {
				container: {
					height: '24.125rem',
					background: 'semantic.surface.light.white',
					borderRadius: 0,
				},
				phoneWrapper: {
					'& img': {
						background: 'semantic.surface.light.white',
					},
				},
				appDetails: {
					marginTop: '0.875rem',
					padding: 0,
				},
			},
		},
	},
});

export const sectionTitle = css({
	color: 'semantic.text.grey.2',
	cursor: 'default',
	marginTop: '0.9375rem',
	textStyle: 'Semantics/Display/Small',
	display: 'flex',
});

export const sectionSubtitle = css({
	marginTop: '1rem',
	color: 'semantic.text.grey.2',
	width: '27rem',
	cursor: 'default',
	textStyle: 'Semantics/Para/Large',
	textAlign: 'justify',
});

export const downloadLinks = css({
	display: 'flex',
	marginTop: '3rem',

	'& a img': {
		height: '2.5rem',
	},
});

export const playStore = css({
	marginLeft: '1rem',
});
