import React, { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useZStore } from 'Zustand/ZustandProvider';

import { Icon, Text } from '@headout/eevee';
import { PageSection } from '@headout/espeon/components/common/PageSection';
import { SliceNearbyThingsToDoSection } from '@headout/espeon/components/SliceNearbyThingsToDoSection';
import SvgChevronRight from '@headout/onix/web/ui/chevron/stroke/ChevronRight';

import Conditional from 'Components/common/conditional';

import { trackEvent } from 'Utils/analytics';
import { getCityUrl } from 'Utils/cityUtils';
import { getCurrentCityCode, getCurrentLanguageCode } from 'Utils/stateUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	CITY_PAGE,
} from 'Constants/analytics';
import { strings } from 'Constants/strings';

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
	const currentCityCode = useSelector(getCurrentCityCode);
	const paramLang = useSelector(getCurrentLanguageCode);
	const router = useRouter();

	const nearbyCities = useZStore(
		state =>
			state.nearByCities[currentCityCode]?.map(
				cityCode => state.cities[cityCode],
			) ?? [],
	);

	const cityItems = useMemo(
		() =>
			nearbyCities?.map((city, index) => {
				return {
					id: city.cityCode,
					title: strings.formatString(
						strings.THINGS_TO_DO_IN_CITY,
						city.displayName,
					),
					subtitle: city.country.displayName,
					imageUrl: city.imageURL,
					href: getCityUrl({ city, paramLang }),
					renderImageInServer: index < (imagesInView || 0),
				};
			}) ?? [],
		[nearbyCities, paramLang, imagesInView],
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
			<Text as='span'>{strings.CMN_SEE_ALL}</Text>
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
