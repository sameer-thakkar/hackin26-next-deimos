import dynamic from 'next/dynamic';

import {
	browseByThemesPropsSelector,
	experiencesPropsSelector,
	itinerariesPropsSelector,
	nearByCitiesPropsSelector,
	personaPropsSelector,
	productListPropsSelector,
	topCollectionsPropsSelector,
	topOffersPropsSelector,
} from 'Containers/mobile/cityPage/componentRegistry/utils/cityPageSectionsPropSelectors';

import { cityProductFeedDataLoader } from './utils/dataLoadHelpers/cityProductFeedDataLoader';
import { sectionDataLoader } from './utils/dataLoadHelpers/sectionDataLoadHelper';
import { topAttractionsDataLoader } from './utils/dataLoadHelpers/topAttractionsDataLoadHelper';
import { BrowseByThemesDataStoreHelper } from './utils/dataStoreHelpers/browseByThemesDataStoreHelper';
import { CityProductFeedDataStoreHelper } from './utils/dataStoreHelpers/cityProductFeedDataStoreHelper';
import { ItinerariesDataStoreHelper } from './utils/dataStoreHelpers/itinerariesDataStoreHelper';
import { NearbyCitiesDataStoreHelper } from './utils/dataStoreHelpers/nearbyCitiesDataStoreHelper';
import { PersonasDataStoreHelper } from './utils/dataStoreHelpers/personasDataStoreHelper';
import { ProductListDataStoreHelper } from './utils/dataStoreHelpers/productListDataStoreHelper';
import { TopAttractionsDataStoreHelper } from './utils/dataStoreHelpers/topAttractionsDataStoreHelper';
import type { TComponentRegistry } from './types';

const TopAttractionSectionV2 = dynamic(
	() =>
		import(
			/* webpackChunkName: 'TopAttractionSectionV2' */ 'Components/mobile/topAttractionSectionV2'
		),
);

const SliceTopAttractionsSectionLoader = dynamic(() =>
	import(
		/* webpackChunkName: 'SliceTopAttractionsSectionLoader' */ '@headout/espeon/components/SliceTopAttractionsSection'
	).then(mod => mod.SliceTopAttractionsSectionLoader),
);

const ItinerariesBlogSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ItinerariesBlogSection' */ 'Components/mobile/itinerariesBlogSection'
		),
);

const TopOffers = dynamic(
	() =>
		import(
			/* webpackChunkName: 'TopOffers' */ 'Components/mobile/topOffersSection'
		),
);

const TopOffersSectionLoader = dynamic(() =>
	import(
		/* webpackChunkName: 'TopOffersSectionLoader' */ 'Components/mobile/topOffersSection/topOffersSectionLoader'
	).then(mod => mod.TopOffersSectionLoader),
);

const PersonaSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'PersonaAffinityEntryBox' */ 'Containers/mobile/PersonaAffinityEntryBox/'
		),
);

const CityPageProductFeed = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CityPageProductFeed' */ 'Containers/mobile/cityPageProductFeed'
		),
);

const ProductFeedLoader = dynamic(() =>
	import(
		/* webpackChunkName: 'ProductFeedLoader' */ 'Containers/mobile/cityPageProductFeed/components/ProductFeedLoader'
	).then(mod => mod.ProductFeedLoader),
);

const HorizontalCityCardGallery = dynamic(() =>
	import(
		/* webpackChunkName: 'HorizontalCityCardGallery' */ 'Components/mobile/horizontalCityCardGallery/'
	).then(mod => mod.HorizontalCityCardGallery),
);

const ThingsToDoSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'thingsToDoSection' */ 'Components/mobile/thingsToDoSection'
		),
);

const ExperiencesSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ExperiencesSection' */ 'Components/mobile/experiencesSection'
		),
);

const ExperiencesSectionLoader = dynamic(() =>
	import(
		/* webpackChunkName: 'ExperiencesSectionLoader' */ 'Components/mobile/experiencesSection/components/ExperiencesSectionLoader'
	).then(mod => mod.ExperiencesSectionLoader),
);

const LfcWrapper = dynamic(() =>
	import(
		/* webpackChunkName: 'LfcWrapper' */ 'Containers/mobile/cityPage/components/lfcWrapper'
	).then(mod => mod.LfcWrapper),
);

const BrandPositionCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: 'BrandCarouselSection' */ 'Components/common/BrandPositionCarousel'
		),
);

const BrandCarouselSection = ({ sectionTitle }: { sectionTitle?: string }) => (
	<BrandPositionCarousel
		isMobile
		variant='cityPageMweb'
		heading={sectionTitle}
	/>
);
BrandCarouselSection.displayName = 'BrandCarouselSection';

/**
 * Component registry for mobile city page sections. This registry stores the complete configuration
 * for each section type, including React components, data loading logic, and state management utilities.
 *
 * ## What it stores:
 * Each entry contains:
 * - **Component**: The React component to render for this section
 * - **ComponentLoader**: Optional loading component displayed while data is being fetched
 * - **dataLoader**: Function that fetches data from APIs based on city, language, and currency
 * - **storeLoadedData**: Function that stores fetched data into the state
 * - **componentPropsSelector**: Selector function that extracts props needed by the component
 * - **rStoreLoadedDataPropsSelector**: Redux state selector for props required when storing data
 * - **zStoreLoadedDataPropsSelector**: Zustand state selector for props required when storing data
 * - **getSectionMetaData**: Optional function to extract metadata from API responses, the metadata will be passed to the component as props
 *
 * ## Flow:
 * 1. **Data Loading**: `dataLoader` fetches section data from APIs using city context
 * 2. **State Storage**: `storeLoadedData` saves the fetched data to application state
 * 3. **Props Selection**: `componentPropsSelector` extracts relevant data for component rendering
 * 4. **Component Rendering**: `Component` renders the section with selected props
 *
 * ## Usage:
 * The registry is used by the city page architecture to dynamically render sections
 * based on the city page sections api
 */
export const ComponentRegistry: TComponentRegistry = {
	TOP_COLLECTIONS: {
		Component: TopAttractionSectionV2,
		ComponentLoader: (
			<SliceTopAttractionsSectionLoader
				collectionCardCount={4}
				experienceCardCount={4}
				showExperienceCardsForFirst={true}
			/>
		),
		componentPropsSelector: topCollectionsPropsSelector,
		dataLoader: topAttractionsDataLoader,
		storeLoadedData: TopAttractionsDataStoreHelper.storeLoadedData,
		rStoreLoadedDataPropsSelector:
			TopAttractionsDataStoreHelper.rStoreLoadedDataPropsSelector,
		zStoreLoadedDataPropsSelector:
			TopAttractionsDataStoreHelper.zStoreLoadedDataPropsSelector,
	},
	ITINERARIES: {
		Component: ItinerariesBlogSection,
		componentPropsSelector: itinerariesPropsSelector,
		dataLoader: sectionDataLoader,
		storeLoadedData: ItinerariesDataStoreHelper.storeLoadedData,
		rStoreLoadedDataPropsSelector:
			ItinerariesDataStoreHelper.rStoreLoadedDataPropsSelector,
		zStoreLoadedDataPropsSelector:
			ItinerariesDataStoreHelper.zStoreLoadedDataPropsSelector,
	},
	CITY_TOP_OFFERS: {
		Component: TopOffers,
		ComponentLoader: <TopOffersSectionLoader />,
		getSectionMetaData: (loaderResponse: any) => {
			const { result } = loaderResponse;
			const { entityType, entityId, sortType, filterType } = result;
			return {
				entityType,
				entityId,
				sortType,
				filterType,
			};
		},
		componentPropsSelector: topOffersPropsSelector,
		dataLoader: sectionDataLoader,
		storeLoadedData: ProductListDataStoreHelper.storeLoadedData,
		zStoreLoadedDataPropsSelector:
			ProductListDataStoreHelper.zStoreLoadedDataPropsSelector,
	},
	PERSONA: {
		Component: PersonaSection,
		componentPropsSelector: personaPropsSelector,
		dataLoader: sectionDataLoader,
		storeLoadedData: PersonasDataStoreHelper.storeLoadedData,
		rStoreLoadedDataPropsSelector:
			PersonasDataStoreHelper.rStoreLoadedDataPropsSelector,
		zStoreLoadedDataPropsSelector:
			PersonasDataStoreHelper.zStoreLoadedDataPropsSelector,
	},
	PRODUCT_LIST: {
		Component: CityPageProductFeed,
		ComponentLoader: <ProductFeedLoader />,
		componentPropsSelector: productListPropsSelector,
		getSectionMetaData: (loaderResponse: any) => {
			const { products } = loaderResponse;
			const { result } = products;
			const { productCards } = result;
			const { nextOffset, total } = productCards;
			return {
				initialNextOffset: nextOffset,
				initialTotal: total,
			};
		},
		dataLoader: cityProductFeedDataLoader,
		storeLoadedData: CityProductFeedDataStoreHelper.storeLoadedData,
		rStoreLoadedDataPropsSelector:
			CityProductFeedDataStoreHelper.rStoreLoadedDataPropsSelector,
		zStoreLoadedDataPropsSelector:
			CityProductFeedDataStoreHelper.zStoreLoadedDataPropsSelector,
	},
	NEARBY_CITIES: {
		Component: HorizontalCityCardGallery,
		componentPropsSelector: nearByCitiesPropsSelector,
		dataLoader: sectionDataLoader,
		storeLoadedData: NearbyCitiesDataStoreHelper.storeLoadedData,
		rStoreLoadedDataPropsSelector:
			NearbyCitiesDataStoreHelper.rStoreLoadedDataPropsSelector,
		zStoreLoadedDataPropsSelector:
			NearbyCitiesDataStoreHelper.zStoreLoadedDataPropsSelector,
	},
	BROWSE_BY_THEMES: {
		Component: ThingsToDoSection,
		componentPropsSelector: browseByThemesPropsSelector,
		dataLoader: sectionDataLoader,
		storeLoadedData: BrowseByThemesDataStoreHelper.storeLoadedData,
		rStoreLoadedDataPropsSelector:
			BrowseByThemesDataStoreHelper.rStoreLoadedDataPropsSelector,
		zStoreLoadedDataPropsSelector:
			BrowseByThemesDataStoreHelper.zStoreLoadedDataPropsSelector,
	},
	EXPERIENCES: {
		Component: ExperiencesSection,
		ComponentLoader: <ExperiencesSectionLoader />,
		getSectionMetaData: (loaderResponse: any) => {
			const { result } = loaderResponse;
			const { entityType, entityId, sortType, filterType } = result;
			return {
				entityType,
				entityId,
				sortType,
				filterType,
			};
		},
		componentPropsSelector: experiencesPropsSelector,
		dataLoader: sectionDataLoader,
		storeLoadedData: ProductListDataStoreHelper.storeLoadedData,
		zStoreLoadedDataPropsSelector:
			ProductListDataStoreHelper.zStoreLoadedDataPropsSelector,
	},
	LFC: {
		Component: LfcWrapper,
	},
	BRAND_CAROUSEL: {
		Component: BrandCarouselSection,
	},
};
