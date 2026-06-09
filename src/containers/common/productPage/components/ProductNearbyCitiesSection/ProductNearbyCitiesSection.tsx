import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import { getCitiesMap as getZCitiesMap } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { DEFAULT_LANGUAGE } from '@headout/espeon/constants/localisation';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useFetchQuery } from 'Hooks/useFetchQuery';
import { isBot as selectIsBot } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { ProductNearbyCitiesSectionSkeleton } from './components/ProductNearbyCitiesSectionSkeleton';
import type { TProductNearbyCitiesSectionProps } from './types';

const NearByCitiesCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: 'desktopProductNearByCitiesCarousel' */ 'Components/desktop/nearByCitiesCarousel'
		),
);
const HorizontalCityCardList = dynamic(
	() =>
		import(
			/* webpackChunkName: 'mobileProductHorizontalCityCardList' */ 'Components/mobile/horizontalCityCardList'
		),
);

const FeedSectionContainer = styled.div`
	margin-top: 3rem;
	position: relative;
`;

const FeedSectionHeader = styled.div`
	margin-bottom: 0.75rem;
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	align-items: center;
`;

const FeedSectionTitle = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	color: ${colors.GREY['22']};

	@media (min-width: 768px) {
		max-width: calc(100vw - 8.25rem);
	}
`;

export const ProductNearbyCitiesSection = ({
	cityCode,
	isMobile = false,
	lang = DEFAULT_LANGUAGE,
	onScrollIntoView,
}: TProductNearbyCitiesSectionProps) => {
	const intl = useIntlAdapter();
	const isBotRequest = useAppSelector(selectIsBot);
	const citiesMap = useZStore(getZCitiesMap);
	const nearByCityCodes = useZStore(state =>
		cityCode ? state.nearByCities[cityCode] || [] : [],
	);
	const isNearbyCitiesLoaded = useZStore(state =>
		cityCode ? state.nearByCitiesDataLoaded[cityCode] ?? false : false,
	);
	const loadNearByCitiesByCity = useZStore(
		state => state.loadNearByCitiesByCity,
	);

	const { loading } = useFetchQuery(
		[cityCode, lang],
		() =>
			loadNearByCitiesByCity({
				cityCode: cityCode!,
				language: lang,
			}),
		{
			enabled:
				!isBotRequest && Boolean(cityCode) && !isNearbyCitiesLoaded,
		},
	);

	if (!isBotRequest && (loading || !isNearbyCitiesLoaded)) {
		return <ProductNearbyCitiesSectionSkeleton isMobile={isMobile} />;
	}

	if (!nearByCityCodes.length) {
		return null;
	}

	if (isMobile) {
		return (
			<FeedSectionContainer>
				<FeedSectionHeader>
					<FeedSectionTitle>
						{intl.getMessage<string>('NEARBY_CITIES_TO_EXPLORE')}
					</FeedSectionTitle>
				</FeedSectionHeader>
				<HorizontalCityCardList
					paramLang={lang}
					cityCodes={nearByCityCodes}
					citiesMap={citiesMap}
					isNearbyCities
					showViewAll
					showChevron
					gridSpace='small'
				/>
			</FeedSectionContainer>
		);
	}

	return <NearByCitiesCarousel onScrollIntoView={onScrollIntoView} />;
};
