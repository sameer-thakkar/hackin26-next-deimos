import React from 'react';
import Link from 'next/link';
import classNames from 'classnames';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import HorizontalCard from 'Components/mobile/horizontalCard';

import { ChevronRight } from 'Assets/svg/productCard';

import {
	getCity,
	getCityCountryName,
	getCityDisplayName,
	getCityImage,
	getCityUrl,
} from 'Utils/cityUtils';

import {
	NEAR_BY_CITIES_COUNT,
	TOP_DESTINATIONS_COUNT,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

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
}: Props) => (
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
							{strings.CMN_SEE_ALL}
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
			gridSpace='medium'
		>
			{cityCodes.map((cityCode: any, index: any) => {
				if (isHomePage && index > TOP_DESTINATIONS_COUNT - 1) return;
				if (isNearbyCities && index > NEAR_BY_CITIES_COUNT - 1) return;
				return (
					<HorizontalCard
						title={strings.formatString(
							strings.THINGS_TO_DO_IN_CITY,
							getCityDisplayName(citiesMap, cityCode),
						)}
						countryName={getCityCountryName(citiesMap, cityCode)}
						imageURL={getCityImage(citiesMap, cityCode)}
						key={index}
						href={getCityUrl({
							city: getCity(citiesMap, cityCode),
							paramLang,
						})}
						renderImageInServer={index < (imagesInView || 0)}
						marginX='0'
					/>
				);
			})}
		</MobileCarousel>
	</div>
);

export default HorizontalCityCardList;
