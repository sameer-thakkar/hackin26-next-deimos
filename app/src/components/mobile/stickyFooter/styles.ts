import { css, cva } from '@headout/pixie/css';

export const stickyFooterWrapper = css({
	position: 'fixed',
	bottom: '0',
	width: '100%',
	backgroundColor: 'semantic.surface.light.white',
	zIndex: 100,
	borderTop: '1px solid',
	borderColor: 'semantic.dividers.dark',
	display: 'flex',
	justifyContent: 'space-around',
	alignItems: 'center',
	height: '3.75rem',
});

export const tile = cva({
	base: {
		alignItems: 'center',
		cursor: 'pointer',
		display: 'flex',
		flexDirection: 'column',
		justifyContent: 'center',
		textAlign: 'center',
		width: '33%',
		fontSize: 'font.size.10',
	},
	variants: {},
});

export const icon = css({
	position: 'relative',
	fontSize: 'font.size.10',
});

export const footerElementText = css({
	marginTop: '0.25rem',
	fontSize: 'font.size.10',
	height: '1rem',
});

export const elementText = cva({
	base: {
		color: 'semantic.text.grey.3',
		textStyle: 'Semantics/UI Label/Extra Small',
	},
	variants: {
		isActive: {
			true: {
				color: 'semantic.text.grey.1',
			},
		},
	},
});

export const imageContainer = css({
	position: 'relative',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
});

export const userImage = css({
	width: '22px',
	height: '22px',
	borderRadius: '50%',
	overflow: 'hidden',
	position: 'relative',

	'& svg, & img': {
		// @ts-ignore
		userDrag: 'none',
		width: '100%',
		height: '100%',
		objectFit: 'cover',
	},
});

export const categoriesTab = cva({
	base: {
		backgroundColor: 'semantic.surface.light.white',
		border: 'none',
	},
	variants: {
		isActive: {
			true: {
				'& svg path': {
					fill: 'semantic.surface.dark.black',
					stroke: 'semantic.surface.dark.black',
				},
			},
		},
	},
});

export const feedTab = cva({
	base: {},
	variants: {
		isActive: {
			true: {
				'& svg': {
					fill: 'semantic.surface.dark.black',
				},
				'& .compass': {
					stroke: 'semantic.surface.light.white',
					fill: 'semantic.surface.light.white',
				},
			},
		},
	},
});

export const accountTab = cva({
	base: {},
	variants: {
		isActive: {
			true: {},
		},
		isLoggedIn: {
			true: {},
		},
	},
	compoundVariants: [
		{
			isActive: true,
			isLoggedIn: true,
			css: {
				'& svg': {
					fill: 'semantic.surface.dark.black',
				},
				'& svg path': {
					fill: 'semantic.surface.dark.black',
					stroke: 'semantic.surface.dark.black',
				},
			},
		},
	],
});
