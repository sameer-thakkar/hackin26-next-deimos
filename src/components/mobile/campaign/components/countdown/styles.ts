import { sva } from '@headout/pixie/css';

export const countdown = sva({
	slots: ['root', 'text'],
	base: {
		root: {
			paddingTop: 'space.1',
			paddingStart: '[4.5px]',
			paddingEnd: '[4.5px]',
			paddingBottom: '[2.5px]',
			display: 'flex',
			gap: 'space.2',
			textStyle: 'Semantics/UI Label/Regular (Heavy)',
			textAlign: 'center',
			alignItems: 'center',
			borderRadius: 'radius.6',
		},
		text: {
			minWidth: '[18px]',
		},
	},
	variants: {
		theme: {
			white: {
				root: {
					background: 'core.white.a05',
					color: 'semantic.text.white',
					border: '1px solid token(colors.core.white.a10)',
					boxShadow: '0px 2px 4px -2px token(colors.core.black.a10)',
				},
			},
			green: {
				root: {
					background: 'semantic.surface.light.success.1',
					color: 'semantic.text.positive',
					border: '1px solid token(semantic.core.okaygreen.200)',
				},
			},
		},
	},
	defaultVariants: {
		theme: 'white',
	},
});
