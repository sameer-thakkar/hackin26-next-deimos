import { sva } from '@headout/pixie/css';

export const experienceCardsSkeletonStyles = sva({
	slots: [
		'wrapper',
		'arrow',
		'title',
		'container',
		'viewAllCta',
		'viewAllText',
	],
	base: {
		wrapper: {
			width: '100%',
			display: 'grid',
			background: 'semantic.surface.light.grey.2',
			position: 'relative',
			paddingBottom: 'space.16',
			marginTop: 'space.20',
			border: '[1px solid token(colors.semantic.dividers.dark)]',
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
			width: '[200px]',
			height: '[24px]',
			marginLeft: 'space.16',
			marginBottom: 'space.16',
			marginTop: 'space.24',
			borderRadius: 'radius.4',
			animation: 'shimmerSkeletonKeyframe 1.8s linear infinite forwards',
			background:
				'linear-gradient(to right, #e6e5e5 8%, #f9f7f7 38%, #e6e5e5 54%)',
		},
		container: {
			position: 'relative',
			width: '100%',
			overflowX: 'auto',
			overflowY: 'hidden',
			display: 'flex',
			gap: 'space.16',
			paddingY: '0',
			paddingX: 'space.16',
			scrollbarWidth: 'none',
		},
		viewAllCta: {
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			minHeight: '100%',
			minWidth: '[130px]',
			gap: 'space.4',
		},
		viewAllText: {
			width: '[60px]',
			height: '[16px]',
			borderRadius: 'radius.4',
			animation: 'shimmerSkeletonKeyframe 1.8s linear infinite forwards',
			background:
				'linear-gradient(to right, #e6e5e5 8%, #f9f7f7 38%, #e6e5e5 54%)',
			backgroundSize: '312px 100%',
		},
	},
});

export const shimmerSkeletonKeyframe = {
	'0%': {
		backgroundPosition: '[312px] 0',
	},
	'100%': {
		backgroundPosition: '[-312px] 0',
	},
};
