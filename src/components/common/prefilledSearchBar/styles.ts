import { sva } from '@headout/pixie/css';

export const prefilledSearchBarStyles = sva({
	slots: ['root', 'text'],
	base: {
		root: {
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'space-between',
			gap: 'space.12',
			background: 'semantic.surface.light.white',
			cursor: 'text',
			textStyle: 'ui.label.medium',
			color: 'semantic.text.grey.2',
		},
		text: {
			overflow: 'hidden',
			textOverflow: 'ellipsis',
			whiteSpace: 'nowrap',
		},
	},
	variants: {
		variant: {
			block: {
				root: {
					width: '[100%]',
					padding: 'token(spacing.space.14) token(spacing.space.16)',
					marginBlock: 'space.16',
					borderRadius: 'radius.8',
					border: '[1px solid token(colors.semantic.dividers.primary)]',
				},
			},
			overlay: {
				root: {
					position: 'absolute',
					inset: '[0]',
					zIndex: [2],
					padding: '[0 token(spacing.space.16)]',
					borderRadius: 'radius.8',
				},
			},
		},
	},
	defaultVariants: {
		variant: 'block',
	},
});
