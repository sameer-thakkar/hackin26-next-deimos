import { sva } from '@headout/pixie/css';

export const travelGuideStyles = sva({
	slots: ['container', 'contentPageBanner', 'title', 'header'],
	base: {
		contentPageBanner: {
			width: '100vw',
			marginTop: '-56px',
			paddingBlockStart: '56px',
			backgroundRepeat: 'no-repeat',
			backgroundSize: 'cover',
		},
		header: {
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'flex-start',
			padding: '0 1rem',
			position: 'sticky',
			top: '0',
			left: '0',
			width: '100%',
			height: '56px',
			backgroundColor: 'semantic.surface.light.white',
			zIndex: '100',
			transition: 'outline-width 0.1s cubic-bezier(0.7,0,0.3,1)',
			outlineColor: '#ebebeb',
			outlineWidth: '1px',
			outlineStyle: 'solid',
			'& button': {
				background: 'none',
				border: 'none',
				cursor: 'pointer',
				padding: '0',
				marginRight: '1rem',
			},
			'&.transparent': {
				backgroundColor: 'transparent',
				boxShadow: 'none',
				outlineWidth: '0',
			},
		},
		title: {
			//oldFontToken: Heading/Large;
			fontFamily: 'font.family.hd',
			fontSize: 'font.size.24',
			fontWeight: 'font.weight.500',
			lineHeight: 'lh.28',
			letterSpacing: 'ls.8',
			color: 'semantic.text.grey.2',
			marginBottom: '28px',
		},
		container: {
			backgroundColor: 'semantic.surface.light.white',
			'& .blogs-section-heading': {
				marginBottom: '1rem',
			},
			'& .heading-text': {
				// oldFontToken: Heading/Small;
				fontFamily: 'font.family.hd',
				fontSize: 'font.size.18',
				fontWeight: 'font.weight.500',
				lineHeight: 'lh.24',
				letterSpacing: 'ls.6',
				maxWidth: '69%',
			},

			'& .search-input-wrapper': {
				marginInline: '1rem !important',
				// top: '-30px',
			},
			'& .search-feed-container + div': {
				marginBlockStart: '-10px',
			},
			'& .feed-elements-heading': {
				paddingInline: '1rem',
				margin: '0 0 1rem',
			},
			'& .product-list-wrapper .product-grid-wrapper .product-card-on-visible:last-child':
				{
					margin: '0 !important',
				},
			'& .product-grid-wrapper': {
				padding: '0 1rem 1.5rem 1rem',
				'&::-webkit-scrollbar': {
					display: 'none',
				},
			},
			'& .top-attractions-carousel-wrapper': {
				'& .collection-card:last-child': {
					marginRight: '0',
				},
				paddingInlineStart: '0.5rem',
				paddingInlineEnd: '1rem',
			},
			'& .city-page-revamped-filter-header': {
				margin: '0 0 2px !important',
			},
			'& .product-feed-heading': {
				maxWidth: 'initial',
			},
			'& .must-do-section-container': {
				margin: '3rem 1rem 4rem',
				marginBottom: '6px',
			},
			'& .section-heading': {
				marginLeft: '1rem !important',
			},
			'& .revamped-blogs-grid': {
				padding: '0 1rem !important',
			},
			'& .first-cat-tab': {
				marginLeft: '1rem !important',
			},
			'& .long-form-wrapper': {
				padding: '0 1rem 3rem !important',
			},
			'& .download-section-container': {
				margin: '0 1rem 3rem',
			},
			'& .circular-categories-wrapper': {
				padding: '0 0.625rem 0.625rem',
			},
			'& .product-card-v3 .review-count': {
				color: 'sesemantic.text.candy',
			},
			'& .blogs-section-container': {
				marginTop: '3rem',
			},
			'& .review-section-container': {
				marginTop: '3rem !important',
				marginBottom: '3rem',
			},
			'& .nearby-container': {
				marginTop: '3rem !important',
				marginBottom: '3rem !important',
			},
			'& .nearby-cities-see-all': {
				top: '4px',
			},
			'& .review-section-heading': {
				padding: '0 1rem !important',
			},
			'& .review-section-carousel': {
				padding: '0 0.25rem !important',
			},
			'& .review-section-heading-wrapper': {
				marginBottom: '1rem !important',
			},
		},
	},
});
