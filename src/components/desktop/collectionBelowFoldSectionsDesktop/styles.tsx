import { css, cva } from '@headout/pixie/css';

export const collectionBelowFoldSectionsDesktopStylesRecipe = cva({
	base: {
		maxWidth: '[75rem]',
		minWidth: '[62.5rem]',
		display: 'flex',
		margin: '[0 auto]',
		flexDirection: 'column',
		width: '100%',
	},
	variants: {
		type: {
			headoutPicks: {
				margin: '[72px auto 60px]',
			},
			pinnedCards: {
				margin: '[token(spacing.space.48) auto 0 auto]',
			},
			productCards: {
				margin: '[token(spacing.space.96) auto 0 auto]',
				gap: '[46px]',
			},
			carouselSections: {
				margin: '[0 auto token(spacing.space.48) auto]',
			},
			aboutPoi: {
				marginBlock: '[36px]',
			},
			whyVisit: {
				marginBlock: '[36px]',
			},
			highlights: {
				marginBlock: '[36px]',
			},
			nearbyCitiesSection: {
				margin: '[72px auto 0]',

				'& .cities-list-v2-scroll-wrapper': {
					marginBottom: '0',
				},
			},
			breadCrumbContainer: {
				margin: '[0 auto token(spacing.space.48) auto]',
			},
		},
		consumer: {
			default: {},
			entertainmentCollection: {
				'& .blogs-section-container': {
					marginBottom: 'space.40 !important',
				},

				'& .collection-below-fold-sections-things-to-do-section': {
					marginTop: 'space.40 !important',
				},

				nearbyCitiesSection: {
					marginTop: 'space.40',
				},
			},
		},
	},
	defaultVariants: {
		consumer: 'default',
	},
});

export const spaceBlockStylesRecipe = css({
	width: '100%',
	height: 'var(--size, 1.6rem)',
});

export const thingsToDoSectionRootOverrideStyles = css.raw({
	marginTop: 'space.40',
});
