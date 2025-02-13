import { sva } from '@headout/pixie/css';

export const experienceCardStyles = sva({
	slots: ['container', 'viewAllCta', 'wrapper', 'title', 'arrow'],
	base: {
		container: {
			position: 'relative',
			width: '100%',
			overflowX: 'auto',
			overflowY: 'hidden',
			display: 'flex',
			gap: 'space.16',
			paddingY: '[0]',
			paddingX: 'space.16',
			scrollbarWidth: 'none',
		},
		viewAllCta: {
			display: 'flex',
			alignItems: 'baseline',
			justifyContent: 'center',
			paddingTop: '[92px]',
			minHeight: '100%',
			minWidth: '[130px]',
			gap: 'space.4',
		},
		wrapper: {
			width: '100%',
			display: 'grid',
			background: 'semantic.surface.light.grey.2',
			position: 'relative',
			transformOrigin: 'top',
			transition:
				'transform 0.3s cubic-bezier(0.7, 0, 0.3, 1), opacity 0.3s cubic-bezier(0.7, 0, 0.3, 1)',
		},
		arrow: {
			position: 'absolute',
			top: '-space.8',
			left: '[71px]',
			width: '[16px]',
			height: '[16px]',
			background: 'semantic.surface.light.grey.2',
			border: '[1px solid token(colors.semantic.dividers.dark)]',
			padding: '[3px]',
			transform: 'rotate(-135deg)',
			borderWidth: '[0 1px 1px 0]',
		},
		title: {
			padding: '[0]',
			paddingLeft: 'space.16',
			textStyle: 'Semantics/Subheading/Large !important',
			color: 'semantic.text.grey.2',
		},
	},
	variants: {
		isVisible: {
			true: {
				wrapper: {
					transform: 'scaleY(1)',
					opacity: 'opacity.100',
					height: 'auto',
					gap: 'space.16',
					paddingY: 'space.16',
					marginTop: 'space.16',
					border: '[1px solid token(colors.semantic.dividers.dark)]',
				},
			},
			false: {
				wrapper: {
					transform: 'scaleY(0)',
					opacity: 'opacity.0',
					height: '[0]',
					overflow: 'hidden',
					border: 'none',
				},
			},
		},
	},
});
