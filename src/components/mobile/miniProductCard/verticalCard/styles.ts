import { sva } from '@headout/pixie/css';

export const miniVerticalCardStyles = sva({
	slots: [
		'container',
		'mediaContainer',
		'contentContainer',
		'ratingContainer',
		'title',
		'priceContainer',
	],
	base: {
		container: {
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'stretch',
			minWidth: '156px',
			maxWidth: '156px',
			rowGap: 'space.8',
			transition: 'transform 300ms cubic-bezier(0.7, 0, 0.3, 1)',
			_active: {
				transform: 'scale(0.98)',
			},
			_focus: {
				transform: 'scale(0.98)',
			},
		},
		mediaContainer: {
			borderRadius: 'radius.8',
			width: '100%',
			height: '98px',
			overflow: 'hidden',
			'& img': {
				width: '100%',
				height: '100% !important',
				objectFit: 'cover',
			},
		},
		contentContainer: {
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'start',
		},
		ratingContainer: {
			display: 'flex',
			flexDirection: 'row',
			alignItems: 'center',
			marginBlockEnd: 'space.4',
		},
		title: {
			color: 'semantic.text.grey.2',
			textStyle: 'Semantics/Subheading/Regular',
			whiteSpace: 'break-spaces',
			WebkitLineClamp: '3',
			overflow: 'hidden',
			marginBlockEnd: 'space.6',
		},
		priceContainer: {
			display: 'flex',
			alignItems: 'start',
			'& .price-block-container': {
				gridRowGap: 'space.2 !important',
				gridColumnGap: 'space.2 !important',
			},
			'& .tour-scratch-price': {
				textStyle: 'Semantics/UI Label/Extra Small !important',
			},
			'& .tour-scratch-price > span': {
				textStyle: 'Semantics/UI Label/Strike/Extra Small !important',
			},
			'& .tour-price': {
				textStyle: 'Semantics/UI Label/Regular (Heavy) !important',
			},
		},
	},
});
