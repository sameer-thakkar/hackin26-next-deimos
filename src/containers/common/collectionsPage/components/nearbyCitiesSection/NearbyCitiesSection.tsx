import { useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/router';
import { shallow } from 'zustand/shallow';
import {
	getCityByCode as getZCityByCode,
	getNearByCityCodes as getZNearByCityCodes,
} from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { Box, Button, Icon, Link } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import type { TSwiperRefActions } from '@headout/espeon/components/common/CustomSwiper';
import { NavigationButtons } from '@headout/espeon/components/common/NavigationButtons';
import { PageSection } from '@headout/espeon/components/common/PageSection';
import {
	EGridSpacing,
	SliceNearbyThingsToDoSection,
} from '@headout/espeon/components/SliceNearbyThingsToDoSection';
import { useSwiperArrows } from '@headout/espeon/hooks/useSwiperArrows';
import ChevronRight from '@headout/onix/web/ui/chevron/stroke/ChevronRight';

import {
	nearbyCitiesSectionPlaceholderStyle,
	pageSectionHeadingRightElementStyles,
	pageSectionOverrideStyles,
} from 'Containers/common/collectionsPage/components/nearbyCitiesSection/styles';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useFetchQuery } from 'Hooks/useFetchQuery';
import { trackEvent, trackSectionViews } from 'Utils/analytics';
import { getCityUrl } from 'Utils/cityUtils';
import { getCurrentLanguageCode, isBot } from 'Utils/stateUtils';
import { ensureTrailingSlash } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';
import { CITIES_SITEMAP_PATH } from 'Constants/constants';

import type { TNearbyCitiesSectionProps } from './types';

export const NearbyCitiesSection = ({
	cityCode,
	heading,
	isMobile = false,
}: TNearbyCitiesSectionProps) => {
	const intl = useIntlAdapter();
	const router = useRouter();
	const swiperRef = useRef<TSwiperRefActions>(null);
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();
	const lang = useAppSelector(getCurrentLanguageCode);
	const isBotRequest = useAppSelector(isBot);
	const nearbyCityCodes = useZStore(
		state => getZNearByCityCodes(state, cityCode),
		shallow,
	);

	const nearbyCities = useZStore(
		state =>
			nearbyCityCodes
				?.map(code => getZCityByCode(state, code))
				.filter((city): city is NonNullable<typeof city> =>
					Boolean(city),
				) ?? [],
		shallow,
	);

	// Get dataLoaded flag from store
	const dataLoaded = useZStore(
		state => state.nearByCitiesDataLoaded[cityCode] ?? false,
	);

	const loadNearByCitiesByCity = useZStore(
		state => state.loadNearByCitiesByCity,
	);

	const { loading, error } = useFetchQuery(
		[cityCode, lang],
		() =>
			loadNearByCitiesByCity({
				cityCode,
				language: lang,
				limit: 10,
			}),
		{ enabled: !isBotRequest && !dataLoaded },
	);

	const rightSectionStyles = pageSectionHeadingRightElementStyles();

	const trackNearbyCitiesView = useMemo(() => {
		return trackSectionViews(
			ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
			COLLECTION_PAGE.NEARBY_CITIES,
		);
	}, []);

	const handleClick = useCallback(
		(id: string, index: number, href: string | undefined) => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.COLLECTION_PAGE.CITY_CARD_CLICKED,
				[ANALYTICS_PROPERTIES.CITY]: nearbyCities[index]?.name,
				[ANALYTICS_PROPERTIES.RANKING]: index + 1,
				[ANALYTICS_PROPERTIES.CITY_CODE]: id,
				[ANALYTICS_PROPERTIES.SECTION]: COLLECTION_PAGE.NEARBY_CITIES,
			});
			if (href) router.push(href);
		},
		[nearbyCities, router],
	);

	const items = useMemo(
		() =>
			nearbyCities.flatMap(city => {
				const cityUrl = getCityUrl({ city, paramLang: lang });
				if (!cityUrl) return [];
				return [
					{
						id: city.cityCode,
						title: intl.formatMessage(
							'THINGS_TO_DO_IN_CITY',
							city.name,
						),
						subtitle: city.country.displayName,
						imageUrl: city.imageURL,
						href: ensureTrailingSlash(cityUrl),
					},
				];
			}),
		[intl, nearbyCities, lang],
	);

	const PageSectionHeadingRightElement = useMemo(() => {
		const handlePrevSlide = () => {
			swiperRef.current?.prevSlide();
		};
		const handleNextSlide = () => {
			swiperRef.current?.nextSlide();
		};

		const handleSeeAllClick = () => {
			router.push(
				ensureTrailingSlash(
					lang
						? `/${lang}${CITIES_SITEMAP_PATH}`
						: CITIES_SITEMAP_PATH,
				),
			);
		};

		return (
			<Box className={rightSectionStyles.root}>
				<Conditional if={!isMobile}>
					<>
						<Link
							as={'anchor'}
							target='_blank'
							href={ensureTrailingSlash(
								lang
									? `/${lang}${CITIES_SITEMAP_PATH}`
									: CITIES_SITEMAP_PATH,
							)}
							text={intl.t('CMN_SEE_ALL')}
						/>
						<NavigationButtons
							disableLeftArrow={!showLeftArrow}
							disableRightArrow={!showRightArrow}
							prevSlide={handlePrevSlide}
							nextSlide={handleNextSlide}
							size='large'
						/>
					</>
				</Conditional>
				<Conditional if={isMobile}>
					<Button
						as='anchor'
						variant='primary'
						btnType='transparent'
						size='small'
						primaryText={intl.t('CMN_SEE_ALL')}
						icon={<Icon svg={ChevronRight} />}
						iconPosition='trailing'
						onClick={handleSeeAllClick}
					/>
				</Conditional>
			</Box>
		);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [intl, isMobile, lang, router, showLeftArrow, showRightArrow]);

	if (loading || !dataLoaded) {
		return <Box className={nearbyCitiesSectionPlaceholderStyle} />;
	}

	if (error || !nearbyCities?.length) {
		return null;
	}

	return (
		<PageSection
			title={heading}
			trackingContext={{
				onSectionViewed: trackNearbyCitiesView,
			}}
			data-qa-marker='qaid-nearby-cities-section'
			data-qa-marker-title='qaid-heading-2'
			overrideStyles={pageSectionOverrideStyles}
			headingRightElement={PageSectionHeadingRightElement}
		>
			<SliceNearbyThingsToDoSection
				items={items}
				isDesktop={!isMobile}
				gridSpacing={
					isMobile ? EGridSpacing.Small : EGridSpacing.Medium
				}
				swiperRef={swiperRef}
				onSlideChanged={onSlideChanged}
				onClick={handleClick}
			/>
		</PageSection>
	);
};
