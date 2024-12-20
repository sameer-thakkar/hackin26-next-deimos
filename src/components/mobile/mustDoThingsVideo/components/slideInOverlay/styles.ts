import { css, sva } from '@headout/pixie/css';

export const fullPageSlideIn = sva({
	slots: ['container', 'navbar', 'backButton', 'video', 'collectionCarousel'],
	base: {
		container: {
			height: '100vh',
			width: '100vw',
			left: 0,
			top: 0,
			background: 'core.primary.black',
			position: 'fixed',
			zIndex: 100002, // navbar is 100001
			display: 'flex',
			flexDirection: 'column',
			justifyContent: 'space-between',
		},
		navbar: {
			width: '100%',
			display: 'flex',
			flexDir: 'row',
			alignItems: 'center',
			padding: 'space.16',
			gap: 'space.16',

			'& h3': {
				textStyle: 'Semantics/Heading/Small',
				color: 'core.primary.white',

				lineClamp: 1,
				WebkitLineClamp: 1,
				overflow: 'hidden',
			},
		},
		video: {
			position: 'absolute',
			top: '50%',
			left: 0,
			transform: 'translateY(-50%)',
			width: '100vw',
			aspectRatio: '17.7/10',
		},
		collectionCarousel: {
			display: 'flex',
			flexDir: 'row',
			gap: 'space.16',
			padding: 'space.16',
			width: '100vw',
			overflow: 'auto',
			'&::-webkit-scrollbar': {
				display: 'none',
			},
		},
	},
});

export const collectionItem = sva({
	slots: [
		'container',
		'image',
		'textContent',
		'rating',
		'title',
		'price',
		'arrow',
	],
	base: {
		container: {
			display: 'flex',
			flexDirection: 'row',
			backdropBlur: '12px',
			gap: 'space.8',
			paddingBlock: 'space.8',
			paddingLeft: 'space.8',
			paddingRight: 'space.16',
			borderRadius: 'radius.8',
			minWidth: '235px',
			border: '1px solid #FFFFFF33',
			background: '#FFFFFF1A',
			backdropFilter: 'blur(6px)',
			transition: 'transform 300ms cubic-bezier(0.7, 0, 0.3, 1)',
			_active: {
				transform: 'scale(0.98)',
			},
			_focus: {
				transform: 'scale(0.98)',
			},
		},
		image: {
			height: '78px',
			width: '58px',
			borderRadius: 'radius.4',
			border: '0.5px solid #FFFFFF1A',
		},
		textContent: {
			display: 'flex',
			flexDirection: 'column',
			color: 'core.primary.white',
			flexGrow: 1,
		},
		rating: {
			textStyle: 'Semantics/UI Label/Extra Small',
			color: 'core.primary.white',

			display: 'flex',
			alignItems: 'center',
			flexDir: 'row',
			gap: 'space.4',

			'& svg path': {
				fill: 'core.primary.white',
				stroke: 'core.primary.white',
			},
		},
		title: {
			textStyle: 'Semantics/Subheading/Regular',
			flexGrow: 1,
			color: 'core.primary.white',
		},
		price: {
			textStyle: 'Semantics/UI Label/Small',
			color: 'core.primary.white',
		},
		arrow: {
			display: 'flex',
			alignItems: 'center',
			'& svg path': {
				stroke: 'core.primary.white',
			},
		},
	},
});
