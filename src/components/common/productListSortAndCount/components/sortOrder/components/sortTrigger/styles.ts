import { sva } from '@headout/pixie/css';

export const sortTriggerStyles = sva({
	slots: ['root', 'customiseIcon', 'label', 'chevronIcon'],
	base: {
		root: {
			display: 'flex',
			alignItems: 'center',
			gap: 'space.4',
			width: 'fit-content',
			border: 'none',
			paddingX: 'space.4',
			paddingY: 'space.2',
			borderRadius: 'radius.4',
			backgroundColor: 'transparent',
			cursor: 'pointer',
			outline: 'none',
			_hover: {
				backgroundColor: 'semantic.surface.light.grey.2',
			},
			_focusVisible: {
				outline: 'none',
			},
		},
		customiseIcon: {
			display: 'flex',
			width: '[16px]',
			height: '[16px]',
			alignItems: 'center',
			justifyContent: 'center',
			'& span': {
				height: '[100%]',
				width: '[100%]',
			},
		},
		label: {
			textStyle: 'ui.label.medium.heavy',
			color: 'semantic.text.grey.2',
		},
		chevronIcon: {
			display: 'flex',
			width: '[16px]',
			height: '[16px]',
			alignItems: 'center',
			justifyContent: 'center',
			marginTop: 'space.2',
			'& span': {
				height: '[100%]',
				width: '[100%]',
			},
		},
	},
	variants: {
		isMobile: {
			true: {
				label: {
					textStyle: 'ui.label.regular.heavy',
				},
				customiseIcon: {
					width: '[12px]',
					height: '[12px]',
				},
				chevronIcon: {
					width: '[12px]',
					height: '[12px]',
				},
			},
			false: {},
		},
	},
	defaultVariants: {
		isMobile: false,
	},
});
