/* Node Modules */
import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
/* Components */
import HorizontalCards from './horizontalCards';
import Conditional from '../common/conditional';
import LSpan from '../common/localizedTags/localizedSpan';
/* Utils */
import {
	getCity,
	getCityCountryName,
	getCityDisplayName,
	getCityImage,
	getCityPageHref,
	getCityUrl,
} from 'Utils/cityUtils';
/* Constants */
import { strings } from 'Constants/strings';
import {
	NEAR_BY_CITIES_COUNT,
	TOP_DESTINATIONS_COUNT,
} from 'Constants/constants';
/* Assets */
import { ChevronRight } from 'Assets/svg/productCard';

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
}) => (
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
				>
					<a className='view-all-link'>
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
		<div className='circular-categories-wrapper clearfix'>
			{cityCodes.map((cityCode, index) => {
				if (isHomePage && index > TOP_DESTINATIONS_COUNT - 1) return;
				if (isNearbyCities && index > NEAR_BY_CITIES_COUNT - 1) return;
				return (
					<HorizontalCards
						title={strings.formatString(
							strings.THINGS_TO_DO_IN_CITY,
							getCityDisplayName(citiesMap, cityCode),
						)}
						countryName={getCityCountryName(citiesMap, cityCode)}
						imageURL={getCityImage(citiesMap, cityCode)}
						key={index}
						clickUrl={getCityUrl({
							city: getCity(citiesMap, cityCode),
							paramLang,
						})}
						hrefPage={getCityPageHref({
							city: getCity(citiesMap, cityCode),
							paramLang,
						})}
						renderImageInServer={index < (imagesInView || 0)}
					/>
				);
			})}
		</div>
	</div>
);

HorizontalCityCardList.propTypes = {
	citiesMap: PropTypes.object,
	paramLang: PropTypes.string,
	showMoreLink: PropTypes.string,
	imagesInView: PropTypes.number,
	showViewAll: PropTypes.bool,
};

export default HorizontalCityCardList;
