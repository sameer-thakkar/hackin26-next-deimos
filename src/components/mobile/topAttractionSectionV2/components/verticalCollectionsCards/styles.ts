import { sva } from '@headout/pixie/css';

export const verticalCollectionsCardsStyles = sva({
	slots: ['verticalCarousel', 'seeAllCta', 'skeletonContainer'],
	base: {
		verticalCarousel: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.20',
		},
		skeletonContainer: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.20',
		},
		seeAllCta: {
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			margin: '0 auto',
			width: 'calc(100% - 32px)',
			paddingY: 'space.12',
			paddingX: 'space.16',
			border: '[1px solid #111]',
			borderRadius: 'radius.12',
			height: '[48px]',
			textStyle: 'Semantics/CTA/Regular',
			color: 'semantic.text.grey.2',
			transition: 'background 0.3s bezier(0.7, 0, 0.3, 1)',

			_hover: {
				background: 'semantic.surface.light.grey.2',
			},
			_active: {
				background: 'semantic.surface.light.grey.2',
			},
		},
	},
});
