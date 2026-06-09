import React, { useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { getCitiesMap, getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { Icon, Text } from '@headout/eevee';
import { PageSection } from '@headout/espeon/components/common/PageSection';
import { SliceNearbyThingsToDoSection } from '@headout/espeon/components/SliceNearbyThingsToDoSection';
import SvgChevronRight from '@headout/onix/web/ui/chevron/stroke/ChevronRight';

import Conditional from 'Components/common/conditional';

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { getCityUrl } from 'Utils/cityUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	CITY_PAGE,
} from 'Constants/analytics';

import {
	carouselOverrideStyles,
	chevronRightIcon,
	pageSectionContentStyles,
	viewAllLinkStyles,
} from './styles';
import type { THorizontalCityCardGallery } from './types';

export const HorizontalCityCardGallery = ({
	imagesInView,
	showViewAll,
	showChevron,
	sectionTitle,
	onScrollIntoView,
}: THorizontalCityCardGallery) => {
	const intl = useIntlAdapter();
	const currentCityCode = useZStore(getCurrentCityCode) || '';
	const paramLang = useAppSelector(getCurrentLanguageCode);
	const router = useRouter();

	const nearbyCities = useZStore(state => {
		const citiesMap = getCitiesMap(state);
		return (
			state.nearByCities[currentCityCode]?.map(
				cityCode => citiesMap[cityCode],
			) ?? []
		);
	});

	const cityItems = useMemo(
		() =>
			nearbyCities?.map((city, index) => {
				return {
					id: city.cityCode,
					title: intl.formatMessage(
						'THINGS_TO_DO_IN_CITY',
						city.displayName,
					),
					subtitle: city.country.displayName,
					imageUrl: city.imageURL,
					href: getCityUrl({ city, paramLang }),
					renderImageInServer: index < (imagesInView || 0),
				};
			}) ?? [],
		[nearbyCities, paramLang, imagesInView, intl],
	);

	const onClick = useCallback(
		(id: string, index: number, href?: string) => {
			const cityName = nearbyCities.find(
				city => city.cityCode === id,
			)?.name;
			trackEvent({
				eventName: ANALYTICS_EVENTS.SITEMAP.CITY_CARD_CLICKED,
				[ANALYTICS_PROPERTIES.CITY]: cityName,
				[ANALYTICS_PROPERTIES.RANKING]: index + 1,
				[ANALYTICS_PROPERTIES.CITY_CODE]: id,
				[ANALYTICS_PROPERTIES.SECTION]: CITY_PAGE.NEARBY_CITIES,
			});
			if (href) {
				router.push(href);
			}
		},
		[nearbyCities, router],
	);

	const trackSeeAllCitiesClicked = useCallback(() => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CITY_PAGE.SEE_ALL_CITIES_CLICKED,
			[ANALYTICS_PROPERTIES.SECTION]: CITY_PAGE.NEARBY_CITIES,
		});
	}, []);

	const showMoreElement = (
		<Link
			prefetch={false}
			href={`${paramLang ? `/${paramLang}` : ''}/cities`}
			className={viewAllLinkStyles}
			onClickCapture={trackSeeAllCitiesClicked}
		>
			<Text as='span'>{intl.t('CMN_SEE_ALL')}</Text>
			<Conditional if={showChevron}>
				<Icon
					svg={SvgChevronRight}
					className={chevronRightIcon}
					width={12}
					height={12}
				/>
			</Conditional>
		</Link>
	);

	if (!cityItems.length || cityItems.length < 3) return null;

	return (
		<PageSection
			title={sectionTitle}
			trackingContext={{
				onSectionViewed: onScrollIntoView,
			}}
			overrideStyles={{
				content: pageSectionContentStyles,
			}}
			{...(showViewAll && {
				headingRightElement: showMoreElement,
			})}
			data-qa-marker='qaid-nearby-cities-section'
			data-qa-marker-title='qaid-heading-2'
		>
			<SliceNearbyThingsToDoSection
				items={cityItems}
				onClick={onClick}
				className={carouselOverrideStyles}
			/>
		</PageSection>
	);
};
