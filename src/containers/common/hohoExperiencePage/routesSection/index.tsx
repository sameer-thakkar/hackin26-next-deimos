import { useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { strings } from '@headout/aqua';
import { Box } from '@headout/eevee';
import { Itinerary } from '@headout/espeon/components/Itinerary';
import { css } from '@headout/pixie/css';

import AttractionsCarousel from 'Containers/common/hohoExperiencePage/AttractionsCarousel';
import { SectionHeading } from 'Containers/common/hohoExperiencePage/AttractionsCarousel/styles';
import RouteDetails from 'Containers/common/hohoExperiencePage/routeDetails';
import type { TItinerary } from 'Containers/common/hohoExperiencePage/routeDetails/types';
import RouteTabs from 'Containers/common/hohoExperiencePage/routesTabs';

import Conditional from 'Components/common/conditional';
import { HtmlContent } from 'Components/common/htmlContent';

import { trackEvent } from 'Utils/analytics';
import { getCityCountryName } from 'Utils/cityUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getPrimaryCategoryId,
	getPrimaryCategoryName,
	getPrimaryCollectionId,
	getPrimaryCollectionName,
	getPrimarySubCategoryId,
	getPrimarySubCategoryName,
} from 'Utils/productUtils';
import { getItineraries, getProduct } from 'Utils/stateUtils';

import type { TAttractionsCarouselImageDimensions } from '../AttractionsCarousel/types';

interface RoutesSectionProps {
	showHopOnHopOffRevampExperiment?: boolean;
	showHoHoExperimentV2?: boolean;
	imageDimensions?: TAttractionsCarouselImageDimensions;
}
const RoutesSection = ({
	showHoHoExperimentV2,
	showHopOnHopOffRevampExperiment,
	imageDimensions,
}: RoutesSectionProps) => {
	const { query } = useRouter();
	const { id, lang } = query;
	const [activeRouteIndex, setActiveRouteIndex] = useState(0);
	const { itineraries: routes } = useSelector(
		state => getItineraries(state, id) ?? {},
	);

	const routesTabsArray = routes?.map((route: Record<string, any>) => {
		const { id: itineraryId, details: { routeName = '' } = {} } =
			route || {};
		return {
			body: (
				<RouteDetails
					routeData={route as TItinerary}
					activeRouteIndex={activeRouteIndex}
					showHoHoExperimentV2={showHoHoExperimentV2}
				/>
			),
			header: routeName,
			id: itineraryId,
		};
	});

	const product = useSelector(state => getProduct(state, id));

	const { currentCity, country } = useSelector((state: RootStateOrAny) => {
		const currentCityCode = state?.city?.currentCityCode;
		const currentCity = state?.city?.citiesMap?.[currentCityCode];

		const country = getCityCountryName(
			state.citiesMap,
			currentCity?.cityCode,
		);

		return { currentCity, country };
	});

	const { summary } = product ?? {};

	const primaryCollectionId = getPrimaryCollectionId(product);
	const primaryCategoryId = getPrimaryCategoryId(product);
	const primarySubCategoryId = getPrimarySubCategoryId(product);
	const primaryCollectionName = getPrimaryCollectionName(product);
	const primaryCategoryName = getPrimaryCategoryName(product);
	const primarySubCategoryName = getPrimarySubCategoryName(product);

	const isMobile = !PlatformUtils.isDesktop();

	const renderItinerary = () => {
		if (showHopOnHopOffRevampExperiment) {
			return routes?.length > 0 ? (
				<Box
					className={css({
						marginTop: 'space.24',
						'& div.custom-swiper-slide': {
							cursor: 'default',
						},
					})}
				>
					<Itinerary
						itineraryData={routes as any}
						strings={{
							ITINERARY: strings.ITINERARY,
							formatString: strings.formatString,
							PREVIOUS: strings.PREVIOUS,
							NEXT: strings.NEXT,
						}}
						isPreviewMode
						lang={lang as any}
						trackEventFn={trackEvent}
						isMobile={isMobile}
						isBot={false}
						isHohoItinerary={true}
						showTitle={false}
						additionalTrackingProperties={{
							currency: product.currency,
							city: (currentCity as any).cityCode,
							categoryId: primaryCategoryId,
							subCategoryId: primarySubCategoryId,
							categoryName: primaryCategoryName,
							subCategoryName: primarySubCategoryName,
							collectionId: primaryCollectionId,
							collectionName: primaryCollectionName,
							country,
							experienceName: product.name,
							tgid: product.id,
							pageType: 'Hop-On Hop-Off',
						}}
					/>
				</Box>
			) : (
				<HtmlContent htmlContent={summary} disableTranslate />
			);
		}

		return (
			<RouteTabs
				tabs={routesTabsArray}
				setActiveIndex={setActiveRouteIndex}
				showHoHoExperimentV2={showHoHoExperimentV2}
			/>
		);
	};

	return (
		<Conditional if={routes?.length}>
			<div id='Routes & Schedules'>
				<AttractionsCarousel
					routeSectionsData={routes?.[activeRouteIndex]?.sections}
					index={activeRouteIndex}
					showHoHoExperimentV2={showHoHoExperimentV2}
					tgid={Number(id)}
					imageDimensions={imageDimensions}
				/>
				<Conditional if={!showHoHoExperimentV2}>
					<SectionHeading
						$showHoHoExperimentV2={showHoHoExperimentV2}
					>
						{strings.HOHO.ROUTES_SCHEDULES}
						<Conditional
							if={
								routesTabsArray?.length === 1 &&
								!showHopOnHopOffRevampExperiment
							}
						>
							{': '} {routesTabsArray?.[0]?.header}
						</Conditional>
					</SectionHeading>
					{renderItinerary()}
				</Conditional>
			</div>
		</Conditional>
	);
};

export default RoutesSection;
