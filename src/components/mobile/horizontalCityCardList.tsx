import React, { useCallback } from 'react';
import Link from 'next/link';
import classNames from 'classnames';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import HorizontalCard from 'Components/mobile/horizontalCard';

import { ChevronRight } from 'Assets/svg/productCard';

import { trackEvent } from 'Utils/analytics';
import {
	getCity,
	getCityCountryName,
	getCityDisplayName,
	getCityImage,
	getCityName,
	getCityUrl,
} from 'Utils/cityUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
	HOME_PAGE,
} from 'Constants/analytics';
import {
	DEFAULT_LANG,
	NEAR_BY_CITIES_COUNT,
	TOP_DESTINATIONS_COUNT,
} from 'Constants/constants';

import MobileCarousel from './mobileCarousel';

type Props = {
	citiesMap?: any;
	paramLang?: string;
	showMoreLink?: string;
	imagesInView?: number;
	showViewAll?: boolean;
	cityCodes?: any;
	showChevron?: any;
	cityFeedPage?: any;
	isHomePage?: boolean;
	isNearbyCities?: any;
	isCreditsPage?: boolean;
	onScrollIntoView?: (ref: any) => void;
	gridSpace?: 'small' | 'medium';
};

const HorizontalCityCardList = ({
	cityCodes,
	citiesMap,
	paramLang,
	imagesInView,
	showViewAll,
	showChevron,
	cityFeedPage,
	isHomePage,
	isNearbyCities,
	isCreditsPage,
	onScrollIntoView,
	gridSpace = 'medium',
}: Props) => {
	const intl = useIntlAdapter();
	const trackCardClick = useCallback(
		(cityCode: string, index: number) => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.SITEMAP.CITY_CARD_CLICKED,
				[ANALYTICS_PROPERTIES.CITY]: getCityName(citiesMap, cityCode),
				[ANALYTICS_PROPERTIES.RANKING]: index + 1,
				[ANALYTICS_PROPERTIES.CITY_CODE]: cityCode,
				[ANALYTICS_PROPERTIES.SECTION]: isHomePage
					? HOME_PAGE.TOP_DESTINATIONS
					: COLLECTION_PAGE.NEARBY_CITIES,
			});
		},
		[citiesMap, isHomePage],
	);

	return (
		<TrackScrollIntoView callback={onScrollIntoView}>
			<div
				className={`circular-categories-container ${
					showViewAll ? 'view-all' : ''
				}`}
			>
				<Conditional if={showViewAll}>
					<div
						className={`view-all-link-wrapper ${
							cityFeedPage ? 'city-feed-page' : ''
						} ${isNearbyCities ? 'nearby-cities-see-all' : ''}`}
					>
						<Link
							prefetch={false}
							href={`${paramLang ? '/[lang]' : ''}/cities`}
							as={`${paramLang ? `/${paramLang}` : ''}/cities`}
							className='view-all-link'
							legacyBehavior
						>
							<a>
								<LSpan className={'view-all-text'}>
									{intl.t('CMN_SEE_ALL')}
								</LSpan>
								<Conditional if={showChevron}>
									<ChevronRight />
								</Conditional>
							</a>
						</Link>
					</div>
				</Conditional>
				<MobileCarousel
					classNameOverride={classNames({
						'circular-categories-wrapper': true,
						'credits-circular-categories-spacing': isCreditsPage,
					})}
					gridSpace={gridSpace}
				>
					{cityCodes.map((cityCode: any, index: any) => {
						if (isHomePage && index > TOP_DESTINATIONS_COUNT - 1)
							return;
						if (isNearbyCities && index > NEAR_BY_CITIES_COUNT - 1)
							return;
						return (
							<HorizontalCard
								title={intl.formatMessage(
									'THINGS_TO_DO_IN_CITY',
									getCityDisplayName(citiesMap, cityCode),
								)}
								countryName={getCityCountryName(
									citiesMap,
									cityCode,
								)}
								imageURL={getCityImage(citiesMap, cityCode)}
								key={index}
								href={getCityUrl({
									city: getCity(citiesMap, cityCode),
									paramLang: paramLang || DEFAULT_LANG,
								})}
								renderImageInServer={
									index < (imagesInView || 0)
								}
								marginX='0'
								trackingContext={{
									onCardClick: () =>
										trackCardClick(cityCode, index),
								}}
							/>
						);
					})}
				</MobileCarousel>
			</div>
		</TrackScrollIntoView>
	);
};

export default HorizontalCityCardList;
