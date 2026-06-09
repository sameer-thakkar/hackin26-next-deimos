import { useCallback, useRef } from 'react';
import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import type { TSwiperRefActions } from '@headout/espeon/components/common/CustomSwiper';

import { SectionHeaderRightContainer } from 'Containers/desktop/citiesFeedPage';

import CityCardList from 'Components/common/cityCardListV2';
import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import NavigationButtons from 'Components/desktop/navigationButtons';
import ViewAllLink from 'Components/desktop/viewAllLink';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { trackEvent } from 'Utils/analytics';
import { getCitiesHref, getCitiesUrl } from 'Utils/cityUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

type TProps = {
	onScrollIntoView?: (ref: any) => void;
};

const NearByCitiesCarousel = ({ onScrollIntoView }: TProps) => {
	const intl = useIntlAdapter();
	const citiesCarouselRef = useRef<TSwiperRefActions>(null);
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();
	const nearByCityCodes = useZStore(state => {
		const currentCityCode = getCurrentCityCode(state) || '';
		return state.nearByCities[currentCityCode] || [];
	});

	const lang = useAppSelector(getCurrentLanguageCode);

	const handleSeeAllClick = useCallback(() => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CITY_PAGE.SEE_ALL_CLICKED,
			[ANALYTICS_PROPERTIES.SECTION]: intl.t('NEARBY_CITIES_TO_EXPLORE'),
		});
	}, [intl]);

	if (!nearByCityCodes?.length) return null;

	return (
		<>
			<FeedSectionHeader
				headingType={'h2'}
				title={intl.t('NEARBY_CITIES_TO_EXPLORE')}
				onScrollIntoView={onScrollIntoView}
			>
				<SectionHeaderRightContainer>
					<ViewAllLink
						href={getCitiesHref(lang)}
						to={getCitiesUrl(lang)}
						onClick={handleSeeAllClick}
					/>
					<Conditional if={nearByCityCodes?.length > 6}>
						<NavigationButtons
							showLeftArrow={showLeftArrow}
							showRightArrow={showRightArrow}
							prevSlide={citiesCarouselRef.current?.prevSlide}
							nextSlide={citiesCarouselRef.current?.nextSlide}
						/>
					</Conditional>
				</SectionHeaderRightContainer>
			</FeedSectionHeader>
			<CityCardList
				paramLang={lang}
				preCalculatedCityCodes={nearByCityCodes}
				isNearByCitiesSection
				citiesCarouselRef={citiesCarouselRef}
				onSlideChanged={onSlideChanged}
			/>
		</>
	);
};

export default NearByCitiesCarousel;
