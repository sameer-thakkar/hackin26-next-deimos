import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { strings } from '@headout/aqua';
import { Box, Text } from '@headout/eevee';
import { ItineraryV2 } from '@headout/espeon/components/ItineraryV2';
import { css, cx } from '@headout/pixie/css';

import { Divider } from 'Containers/desktop/hopOnHopOff/components/Divider';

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

import { BOOKING_FLOW_TYPE, PAGE_TYPE } from 'Constants/constants';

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

	const isMobile = !PlatformUtils.isDesktop();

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
				<ItineraryV2
					itineraryData={itinerararyData}
					strings={{
						ITINERARY: strings.ITINERARY,
						PREVIOUS: strings.PREVIOUS,
						NEXT: strings.NEXT,
						SEE_ALL: strings.SEE_ALL,
					}}
					isPreviewMode
					lang={lang as any}
					trackEventFn={trackEvent}
					isMobile={isMobile}
					isBot={false}
					isHohoItinerary={
						product?.flowType === BOOKING_FLOW_TYPE.HOP_ON_HOP_OFF
					}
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
						pageType: PAGE_TYPE.SELECT,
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
