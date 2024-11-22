import { sva } from '@headout/pixie/css';

export const itinerariesBlogCardStyles = sva({
	slots: [
		'container',
		'bagIcon',
		'pageTurnIcon',
		'cardTitle',
		'cardTitleDaysCount',
		'cardPageCorner',
	],
	base: {
		container: {
			maxWidth: '6.5rem',
			minWidth: '6.5rem',
			height: '8.25rem',
			display: 'flex',
			justifyContent: 'start',
			alignItems: 'start',
			position: 'relative',
			overflow: 'hidden',
			borderRadius: 'radius.12',
			transition: 'transform 300ms cubic-bezier(0.7, 0, 0.3, 1)',
			_active: {
				transform: 'scale(0.98)',
			},
			_focus: {
				transform: 'scale(0.98)',
			},
		},
		bagIcon: {
			position: 'absolute',
			bottom: '0',
			left: '0',
			zIndex: '0',
		},
		pageTurnIcon: {
			position: 'absolute',
			bottom: '-1px',
			right: '-1px',
			zIndex: '0',
		},
		cardTitle: {
			textStyle: 'Semantics/UI Label/Small (Heavy)',
			zIndex: '10',
			paddingBlock: 'space.8',
			paddingInline: 'space.12',
			whiteSpace: 'nowrap',
		},
		cardTitleDaysCount: {
			textStyle: 'Semantics/Display/Regular',
		},
		cardPageCorner: {
			width: '36px',
			height: '36px',
			background: 'rgba(255, 255, 255, 0.08)',
			borderRadius: ' 0 0 10px 0',
			overflow: 'hidden',
			position: 'absolute',
			bottom: 0,
			right: 0,

			_after: {
				content: ' ',
				display: 'inline-block',
				position: 'absolute',
				bottom: '-26px',
				right: '-26px',
				width: '52px',
				height: '52px',
				background: '#D9D9D9',
				transform: 'rotate(45deg)',
				borderRadius: '0 0 10px 0',
				boxShadow: ' -1px -1px 5px rgba(255, 255, 255, 0.3)',
				border: '1px solid rgba(0, 0, 0, 0.1)',
			},
		},
	},
	variants: {
		dayCount: {
			1: {},
		},
	},
});
