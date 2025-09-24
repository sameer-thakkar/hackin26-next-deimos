import {
	browseByThemesSectionTracking,
	experiencesSectionTracking,
	itinerariesSectionTracking,
	nearbyCitiesSectionTracking,
	personaSectionTracking,
	productListSectionTracking,
	topCollectionsSectionTracking,
	topOffersSectionTracking,
} from './cityPageSectionsLoadTrackers';

export const topCollectionsPropsSelector = () => ({
	onScrollIntoView: topCollectionsSectionTracking,
});

export const itinerariesPropsSelector = () => ({
	onScrollIntoView: itinerariesSectionTracking,
});

export const topOffersPropsSelector = () => ({
	onScrollIntoView: topOffersSectionTracking,
});

export const personaPropsSelector = () => ({
	onScrollIntoView: personaSectionTracking,
});

export const productListPropsSelector = () => ({
	onScrollIntoView: productListSectionTracking,
});

export const nearByCitiesPropsSelector = () => ({
	imagesInView: 4,
	showViewAll: true,
	showChevron: true,
	isNearbyCities: true,
	onScrollIntoView: nearbyCitiesSectionTracking,
});

export const browseByThemesPropsSelector = () => ({
	onScrollIntoView: browseByThemesSectionTracking,
	isMobile: true,
	mwebPagePadding: '16px',
});

export const experiencesPropsSelector = () => ({
	enableProductCardViewEvent: false,
	onScrollIntoView: experiencesSectionTracking,
});
