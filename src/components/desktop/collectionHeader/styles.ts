import { sva } from '@headout/pixie/css';

export const collectionHeaderDesktopRecipe = sva({
	slots: [
		'root',
		'content',
		'carousel',
		'header',
		'subtext',
		'jumpLinks',
		'carouselPositioner',
	],
	base: {
		root: {
			display: 'flex',
			gap: 'space.24',
			maxWidth: '75rem',
			minWidth: '63.5rem',
			marginTop: 'space.24',
			width: '100%',
			justifyContent: 'space-between',
		},
		carousel: {
			display: 'flex',
			justifyContent: 'center',
			minWidth: '588px',
			borderRadius: 'border.radius.24',
			position: 'relative',
		},
		header: {
			display: 'block',
			textStyle: 'Semantics/Display/Medium',
			color: 'semantic.text.grey.1',
			'& span': {
				textStyle: 'Semantics/Display/Medium',
				background:
					'linear-gradient(90deg, #8000FF 0%, #7300E5 48%, #8D1AFF 100%)',
				WebkitTextFillColor: 'transparent',
				// ['-webkit-background-clip']: 'text',
				// backgroundClip: 'text',
				color: 'transparent',
			},
		},
		subtext: {
			textStyle: 'Semantics/Para/Medium',
			color: 'semantic.text.grey.3',
			marginTop: 'space.4',
		},
		jumpLinks: {
			marginTop: 'space.32',
		},
	},
	variants: {
		hasMedia: {
			true: {
				header: {
					maxWidth: '[36.5rem]',
				},
				subtext: {
					maxWidth: '[30.375rem]',
				},
			},
			false: {
				root: {
					marginBottom: 'space.32',
				},
				header: {
					maxWidth: '[39.5rem]',
				},
				subtext: {
					maxWidth: '[36.5rem]',
				},
			},
		},
	},
});
