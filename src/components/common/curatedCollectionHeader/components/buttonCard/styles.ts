import { sva } from '@headout/pixie/css';

export const buttonCardRecipe = sva({
	slots: ['root', 'content', 'label', 'subtext', 'chevron'],
	base: {
		root: {
			background: 'semantic.surface.light.white',
			borderRadius: 'radius.12',
			padding: 'space.12',
			display: 'flex',
			gap: 'space.10',
			alignItems: 'center',
			width: 'fit-content',
			cursor: 'default',
		},
		content: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.4',
		},
		label: {
			textStyle: 'Semantics/UI Label/Regular (Heavy)',
			color: 'semantic.text.grey.1',
		},
		subtext: {
			textStyle: 'Semantics/UI Label/Small',
			color: 'semantic.text.grey.3',
			display: 'flex',
			alignItems: 'center',
			columnGap: 'space.4',
		},
		chevron: {
			transform: 'translateY(1.5px)',
		},
	},
	variants: {
		showDivider: {
			true: {
				content: {
					borderLeft:
						'[1px solid token(colors.semantic.dividers.primary)]',
					paddingLeft: 'space.10',
				},
			},
		},
		isClickable: {
			true: {
				root: {
					cursor: 'pointer',
				},
			},
		},
		isPressed: {
			true: {
				root: {
					transform: '[scale(0.95)]',
					transition: '[transform 0.1s ease-in-out]',
				},
			},
		},
	},
});
