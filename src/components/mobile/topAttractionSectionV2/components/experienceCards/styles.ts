import { sva } from '@headout/pixie/css';

export const experienceCardStyles = sva({
	slots: [
		'container',
		'viewAllCta',
		'innerWrapper',
		'title',
		'arrow',
		'experienceCardsWrapper',
	],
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
		innerWrapper: {
			position: 'relative',
			width: '100%',
			display: 'grid',
			background: 'semantic.surface.light.grey.2',
			border: '[1px solid token(colors.semantic.dividers.dark)]',
			gap: 'space.16',
			paddingY: 'space.16',
			marginTop: 'space.16',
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
		experienceCardsWrapper: {
			overflow: 'hidden',
			transition: 'max-height 300ms cubic-bezier(0.7, 0, 0.3, 1)',
			position: 'relative',
			alignItems: 'flex-start',
		},
	},
	variants: {
		isVisible: {
			true: {
				experienceCardsWrapper: {
					maxHeight: '400px',
				},
			},
			false: {
				experienceCardsWrapper: {
					maxHeight: '0',
				},
			},
		},
	},
});
