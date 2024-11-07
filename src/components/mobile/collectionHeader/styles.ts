import { sva } from '@headout/pixie/css';

export const collectionHeaderMobileRecipe = sva({
	slots: [
		'root',
		'content',
		'carouselContainer',
		'header',
		'subtext',
		'jumpLinks',
		'carouselPositioner',
	],
	base: {
		root: {
			paddingX: 'space.16',
			display: 'flex',
			width: '100%',
			flexDirection: 'column',
		},
		carouselContainer: {
			borderRadius: 'border.radius.24',
			position: 'relative',
			marginTop: 'space.16',
			width: '100%',
			aspectRatio: '16/9',
		},
		carouselPositioner: {
			position: 'absolute',
			left: '50%',
			top: '50%',
			transform: 'translate(-50%, -50%)',
		},
		header: {
			textStyle: 'Semantics/Display/XS',
			color: 'semantic.text.grey.1',
			'& span': {
				textStyle: 'Semantics/Display/XS',
				background:
					'linear-gradient(90deg, #8000FF 0%, #7300E5 48%, #8D1AFF 100%)',
				WebkitTextFillColor: 'transparent',
				// ['-webkit-background-clip']: 'text',
				// backgroundClip: 'text',
				color: 'transparent',
			},
		},
		subtext: {
			textStyle: 'Semantics/Para/Small',
			color: 'semantic.text.grey.3',
			marginTop: 'space.4',
		},
		jumpLinks: {
			marginTop: 'space.24',
		},
	},
});
