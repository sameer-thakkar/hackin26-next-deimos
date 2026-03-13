/**
 * Shared dynamic imports for below-fold sections
 * Separated by platform (Desktop/Mobile) with lightweight placeholders
 * to avoid pulling skeleton component JS into the initial bundle.
 */
import dynamic from 'next/dynamic';

import { Box } from '@headout/eevee';

const SECTION_PLACEHOLDER_HEIGHT = '22rem';

const SectionPlaceholder = () => (
	<Box style={{ minHeight: SECTION_PLACEHOLDER_HEIGHT }} />
);

// ============================================================================
// Desktop Dynamic Imports
// ============================================================================

export const NearByDestinationsSectionDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "nearByDestinationsSection" */ 'Containers/common/collectionsPage/components/nearByDestinationsSection'
		).then(mod => mod.NearByDestinationsSection),
	{ loading: SectionPlaceholder },
);

export const ProTipsSectionDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "proTipsSection" */ 'Containers/common/collectionsPage/components/proTipsSection'
		).then(mod => mod.ProTipsSection),
	{ loading: SectionPlaceholder },
);

export const SimilarCollectionsSectionDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "similarCollectionsSection" */ 'Containers/common/collectionsPage/components/similarCollectionsSection'
		).then(mod => mod.SimilarCollectionsSection),
	{ loading: SectionPlaceholder },
);

export const AboutPoiSectionDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "aboutPoiSection" */ 'Containers/common/collectionsPage/components/aboutPoiSection'
		).then(mod => mod.AboutPoiSection),
	{ loading: SectionPlaceholder },
);

export const FunFactsSectionDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "funFactsSection" */ 'Containers/common/collectionsPage/components/funFactsSection'
		).then(mod => mod.FunFactsSection),
	{ loading: SectionPlaceholder },
);

export const WhyVisitSectionDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "whyVisitSection" */ 'Containers/common/collectionsPage/components/whyVisitSection'
		).then(mod => mod.WhyVisitSection),
	{ loading: SectionPlaceholder },
);

export const HighlightsSectionDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "highlightsSection" */ 'Containers/common/collectionsPage/components/highlightsSection'
		).then(mod => mod.HighlightsSection),
	{ loading: SectionPlaceholder },
);

export const PlanYourVisitSectionDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "planYourVisitSection" */ 'Containers/common/collectionsPage/components/planYourVisitSection'
		).then(mod => mod.PlanYourVisitSection),
	{ loading: SectionPlaceholder },
);

export const BlogsSectionDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "blogsSection" */ 'Containers/common/collectionsPage/components/blogsSection'
		).then(mod => mod.BlogsSection),
	{ loading: SectionPlaceholder },
);

export const ThingsToDoSectionDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "thingsToDoSection" */ 'Containers/common/collectionsPage/components/thingsToDoSection'
		).then(mod => mod.ThingsToDoSection),
	{ loading: SectionPlaceholder },
);

export const CollectionReviewsSectionDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "collectionReviewsSection" */ 'Containers/common/collectionsPage/components/reviewsSection'
		).then(mod => mod.CollectionReviewsSection),
	{ loading: SectionPlaceholder },
);

export const NearbyCitiesSectionDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "nearbyCitiesSection" */ 'Containers/common/collectionsPage/components/nearbyCitiesSection'
		).then(mod => mod.NearbyCitiesSection),
	{ loading: SectionPlaceholder },
);

// ============================================================================
// Mobile Dynamic Imports
// ============================================================================

export const NearByDestinationsSectionMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "nearByDestinationsSection" */ 'Containers/common/collectionsPage/components/nearByDestinationsSection'
		).then(mod => mod.NearByDestinationsSection),
	{ loading: SectionPlaceholder },
);

export const ProTipsSectionMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "proTipsSection" */ 'Containers/common/collectionsPage/components/proTipsSection'
		).then(mod => mod.ProTipsSection),
	{ loading: SectionPlaceholder },
);

export const SimilarCollectionsSectionMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "similarCollectionsSection" */ 'Containers/common/collectionsPage/components/similarCollectionsSection'
		).then(mod => mod.SimilarCollectionsSection),
	{ loading: SectionPlaceholder },
);

export const AboutPoiSectionMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "aboutPoiSection" */ 'Containers/common/collectionsPage/components/aboutPoiSection'
		).then(mod => mod.AboutPoiSection),
	{ loading: SectionPlaceholder },
);

export const FunFactsSectionMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "funFactsSection" */ 'Containers/common/collectionsPage/components/funFactsSection'
		).then(mod => mod.FunFactsSection),
	{ loading: SectionPlaceholder },
);

export const WhyVisitSectionMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "whyVisitSection" */ 'Containers/common/collectionsPage/components/whyVisitSection'
		).then(mod => mod.WhyVisitSection),
	{ loading: SectionPlaceholder },
);

export const HighlightsSectionMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "highlightsSection" */ 'Containers/common/collectionsPage/components/highlightsSection'
		).then(mod => mod.HighlightsSection),
	{ loading: SectionPlaceholder },
);

export const PlanYourVisitSectionMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "planYourVisitSection" */ 'Containers/common/collectionsPage/components/planYourVisitSection'
		).then(mod => mod.PlanYourVisitSection),
	{ loading: SectionPlaceholder },
);

export const BlogsSectionMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "blogsSection" */ 'Containers/common/collectionsPage/components/blogsSection'
		).then(mod => mod.BlogsSection),
	{ loading: SectionPlaceholder },
);

export const ThingsToDoSectionMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "thingsToDoSection" */ 'Containers/common/collectionsPage/components/thingsToDoSection'
		).then(mod => mod.ThingsToDoSection),
	{ loading: SectionPlaceholder },
);

export const CollectionReviewsSectionMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "collectionReviewsSection" */ 'Containers/common/collectionsPage/components/reviewsSection'
		).then(mod => mod.CollectionReviewsSection),
	{ loading: SectionPlaceholder },
);

export const NearbyCitiesSectionMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "nearbyCitiesSection" */ 'Containers/common/collectionsPage/components/nearbyCitiesSection'
		).then(mod => mod.NearbyCitiesSection),
	{ loading: SectionPlaceholder },
);
