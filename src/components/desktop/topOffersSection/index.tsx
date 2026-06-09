import { Box } from '@headout/eevee';

import ExperiencesSection from 'Components/desktop/experiencesSection';

import TopOffersBackgroundLeft from 'Assets/svg/cityPage/TopOffersBackgroundLeft';
import TopOffersBackgroundRight from 'Assets/svg/cityPage/TopOffersBackgroundRight';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getProductFeedSortKey } from 'Utils/productUtils';
import {
	getProductCardV2,
	getProductListDataByCityCode,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { CITY_PAGE } from 'Constants/analytics';
import { CITY_FILTER_TYPE, SORT_MODE_KEY } from 'Constants/constants';

import { MIN_TOP_OFFERS_TO_DISPLAY, TOP_OFFERS_LIMIT } from './constants';
import {
	backgroundLeft,
	backgroundRight,
	contentWrapper,
	sectionContainer,
	sectionWrapper,
} from './styles';
import type { TTopOffersSectionProps } from './types';

const TopOffersSection = ({ cityCode, lang }: TTopOffersSectionProps) => {
	const intl = useIntlAdapter();
	const paramKey = getProductFeedSortKey({
		sortType: SORT_MODE_KEY.POPULARITY,
		ids: [CITY_FILTER_TYPE.CITY_TOP_OFFERS],
	});

	const productListData = useAppSelector(state =>
		getProductListDataByCityCode(state, cityCode, paramKey),
	);
	const productIdList: number[] = productListData?.productIdList ?? [];

	const availableProductIds = useAppSelector(state =>
		productIdList.filter(
			(id: number) => getProductCardV2(state, id)?.listingPrice,
		),
	);

	// Only hide after data has loaded and confirmed insufficient products.
	// If productListData is undefined, fetch hasn't happened yet — let ExperiencesSection mount and trigger it.
	if (
		productListData !== undefined &&
		availableProductIds.length < MIN_TOP_OFFERS_TO_DISPLAY
	)
		return null;

	return (
		<Box
			className={sectionWrapper}
			data-qa-marker='qaid-top-offers-section'
		>
			<Box className={backgroundLeft}>
				<TopOffersBackgroundLeft />
			</Box>
			<Box className={backgroundRight}>
				<TopOffersBackgroundRight />
			</Box>
			<Box className={sectionContainer}>
				<Box className={contentWrapper}>
					<ExperiencesSection
						cityCode={cityCode}
						lang={lang}
						filterType={CITY_FILTER_TYPE.CITY_TOP_OFFERS}
						sortType={SORT_MODE_KEY.POPULARITY}
						sectionTitle={intl.t('DEAL_OR_NO_DEAL')}
						sectionAnalyticsKey={CITY_PAGE.TOP_OFFERS}
						minProductsToDisplay={MIN_TOP_OFFERS_TO_DISPLAY}
						limit={TOP_OFFERS_LIMIT}
						showSeeAll={false}
					/>
				</Box>
			</Box>
		</Box>
	);
};

export default TopOffersSection;
