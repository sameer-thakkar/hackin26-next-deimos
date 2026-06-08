import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { getCurrentCityCode as getZCurrentCityCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { PageSection } from '@headout/espeon/components/common/PageSection';
import { ItemCarouselSection } from '@headout/espeon/components/ItemCarouselSection';

import SkeletonLoader from 'Components/common/skeletonLoader';
import Banner from 'Components/desktop/banner';

import { trackEvent, trackSectionViews } from 'Utils/analytics';
import { getBanners } from 'Utils/stateUtils';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	CITY_PAGE,
} from 'Constants/analytics';
import { BANNERS_PLATFORM, PROMO_BANNERS_QA_MARKER } from 'Constants/constants';

import { AUTO_PLAY_TIME_MS, BANNER_HEIGHT_PX } from './constants';
import {
	rootStyles,
	sectionSpacing,
	skeletonWrapper,
	slideStyles,
} from './styles';
import type { TPromoBannersSectionProps } from './types';

const PromoBannersSection = ({
	cityDisplayName,
}: TPromoBannersSectionProps) => {
	const intl = useIntlAdapter();
	const currentCityCode = useZStore(getZCurrentCityCode) || undefined;
	const allBanners = useSelector(state =>
		getBanners({
			state,
			platform: BANNERS_PLATFORM.DESKTOP,
			cityCode: currentCityCode,
		}),
	);

	// allBanners[0] is the city hero used by the Masthead above — skip it
	const banners = allBanners.slice(1);
	const isFetching = allBanners.length === 0;

	const items = useMemo(
		() =>
			banners.map((banner, i) => (
				<Banner
					key={i}
					banner={banner}
					renderImage={i <= 1}
					hideText
					imageHeight={BANNER_HEIGHT_PX}
					cityDisplayName={cityDisplayName}
					bannerIndex={i + 1}
				/>
			)),
		[banners, cityDisplayName],
	);

	const onArrowClick = useCallback((direction: 'left' | 'right') => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CAROUSEL.CHEVRON_CLICKED,
			[ANALYTICS_PROPERTIES.DIRECTION]: capitalizeOnlyFirstLetter(
				direction === 'right' ? 'forward' : 'backward',
			),
			[ANALYTICS_PROPERTIES.SECTION]: CITY_PAGE.PROMO_BANNERS,
		});
	}, []);

	const onSectionViewed = useCallback(
		trackSectionViews(
			ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
			CITY_PAGE.PROMO_BANNERS,
		),
		[],
	);

	// If data has loaded but there are no promo banners, skip the skeleton entirely
	if (!isFetching && banners.length === 0) return null;

	const shouldAutoPlay = banners.length >= 2;

	if (isFetching) {
		return (
			<div className={skeletonWrapper}>
				<SkeletonLoader
					width='100%'
					height='18.75rem'
					borderRadius='0.75rem'
				/>
			</div>
		);
	}

	return (
		<PageSection
			trackingContext={{ onSectionViewed }}
			overrideStyles={{ root: sectionSpacing }}
		>
			<ItemCarouselSection
				className='core-section-header-container'
				data-qa-marker={PROMO_BANNERS_QA_MARKER}
				sectionTitle={intl.t('FEATURED_BANNER_TITLE')}
				sectionTitleAs='h2'
				items={items}
				slidesToShow={1}
				slidesToScrollBy={1}
				slideWidth='75rem'
				showScrollArrows={banners.length > 1}
				autoPlay={shouldAutoPlay}
				autoPlayTimeMs={AUTO_PLAY_TIME_MS}
				pauseAutoPlayOnHover={shouldAutoPlay}
				loop={shouldAutoPlay}
				showSeeAll={false}
				labels={{ seeAll: intl.t('CMN_SEE_ALL') }}
				trackingContext={{ onArrowClick }}
				overrideStyles={{
					root: rootStyles,
					swiperOverrideStyles: {
						slide: slideStyles,
					},
				}}
			/>
		</PageSection>
	);
};

export default PromoBannersSection;
