import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { strings } from '@headout/aqua';
import { Box, Text } from '@headout/eevee';
import { Itinerary } from '@headout/espeon/components/Itinerary';
import { css, cx } from '@headout/pixie/css';

import { Divider } from 'Containers/desktop/hopOnHopOff/components/Divider';

import Conditional from 'Components/common/conditional';
import { HtmlContent } from 'Components/common/htmlContent';

import { trackEvent } from 'Utils/analytics';
import { getCityCountryName } from 'Utils/cityUtils';
import {
	isCruisesItinerary as checkIfCruisesItinerary,
	isHOHOItinerary as checkIfHOHOItinerary,
} from 'Utils/itineraryUtils';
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

const RoutesSection = () => {
	const { query } = useRouter();
	const { id, lang } = query;
	const { itineraries: itinerararyData } = useSelector(
		state => getItineraries(state, id) ?? {},
	);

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
	const isHOHOItinerary = checkIfHOHOItinerary(itinerararyData![0]);
	const isCruisesItinerary = checkIfCruisesItinerary(itinerararyData![0]);

	const isMobile = !PlatformUtils.isDesktop();

	const isItineraryInPreviewMode = !!(
		query.bypassCache && query.itineraryPreviewId
	);
	const itineraryPreviewId = Number(query.itineraryPreviewId);

	const renderItinerary = () => {
		return itinerararyData?.length > 0 ? (
			<Box
				className={cx(
					'tab-detail-section',
					css({
						marginTop: 'space.24',
						'& div.custom-swiper-slide': {
							cursor: 'default',
						},
					}),
				)}
				id='Itinerary'
				data-tab-name={strings.ITINERARY.TAB}
			>
				<Itinerary
					itineraryData={itinerararyData as any}
					strings={{
						ITINERARY: strings.ITINERARY,
						formatString: strings.formatString,
						PREVIOUS: strings.PREVIOUS,
						NEXT: strings.NEXT,
						SEE_ALL: strings.CMN_SEE_ALL,
					}}
					lang={lang}
					trackEventFn={trackEvent}
					isMobile={isMobile}
					isBot={false}
					isHohoItinerary={isHOHOItinerary}
					isCruisesItinerary={isCruisesItinerary}
					showTitle={false}
					isPreviewMode={isItineraryInPreviewMode}
					itineraryPreviewId={itineraryPreviewId}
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
	};

	return (
		<Conditional if={itinerararyData?.length}>
			<Divider showDivider>
				<div id='Routes & Schedules'>
					<Text
						textStyle={
							isMobile ? 'heading.small' : 'heading.regular'
						}
						color='semantic.text.grey.2'
					>
						{strings.HOHO.ROUTES_SCHEDULES}
					</Text>
					{renderItinerary()}
				</div>
			</Divider>
		</Conditional>
	);
};

export default RoutesSection;
