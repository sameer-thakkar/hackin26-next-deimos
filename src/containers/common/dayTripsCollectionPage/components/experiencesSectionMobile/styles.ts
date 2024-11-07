import { sva } from '@headout/pixie/css';

// export const sectionContainerStyles = css({
// 	maxWidth: '75rem',
// 	minWidth: '62.5rem',
// 	display: 'flex',
// 	margin: '0 auto',
// 	flexDirection: 'column',
// 	width: '100%',
// 	marginTop: '2.25rem',

// 	'&.headout-picks': {
// 		margin: '4.5rem auto 3.75rem',
// 	},

// 	'&.section-top-spacer': {
// 		margin: '1rem auto 0',
// 	},

// 	'&.pinned-cards': {
// 		margin: '3rem auto 0 auto',
// 	},

// 	'&.product-cards': {
// 		margin: '6rem auto 0 auto',
// 		gap: '2.875rem',
// 	},

// 	'&.carousel-sections': {
// 		margin: '0 auto 3rem auto',
// 	},

// 	'&.about-poi, &.why-visit, &.highlights': {
// 		marginBlock: '2.25rem',
// 	},

// 	'&.blogs-section': {
// 		margin: '0 auto -4.5rem',
// 	},

// 	'&.nearby-cities-section': {
// 		margin: '4.5rem auto 0',

// 		'& .cities-list-v2-scroll-wrapper': {
// 			marginBottom: '0',
// 		},
// 	},
// });

// const widthStyles = {
// 	maxWidth: '73.5rem',
// 	minWidth: '62.5rem',
// };

export const experiencesSectionStylesRecipe = sva({
	slots: [
		'root',
		'title',
		'productCardsContainer',
		'firstContainer',
		'secondContainer',
	],
	base: {
		root: {
			display: 'flex',
			flexDirection: 'column',
			justifyContent: 'center',
			width: '100%',
			marginTop: 'space.40',
		},
		title: {
			marginLeft: 'space.16',
			marginBottom: 'space.16',
		},
		productCardsContainer: {
			paddingX: 'space.16',
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.24',
		},
		firstContainer: {
			marginBottom: 'space.32',
		},
		secondContainer: {
			marginTop: 'space.32',
		},
	},
});
