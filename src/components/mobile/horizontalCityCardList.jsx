/* Node Modules */
import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { List } from 'immutable';

/* Components */
import HorizontalCards from './horizontalCards';
import Conditional from '../common/conditional';
import LSpan from '../common/localizedTags/localizedSpan';

/* Utils */
import {
	getCityDisplayName,
	getCityImage,
	getCityUrl,
	getCity,
	getCityPageHref,
	getCityCountryName,
} from 'Utils/cityUtils';

/* Constants */
import { strings } from 'Constants/strings';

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
				}`}
			>
				<Link
					prefetch={false}
					href={`${paramLang ? '/[lang]' : ''}/cities`}
					as={`${paramLang ? `/${paramLang}` : ''}/cities`}
				>
					<a className='view-all-link'>
						<LSpan>{strings.CMN_SEE_ALL}</LSpan>
						<Conditional if={showChevron}>
							<ChevronRight />
						</Conditional>
					</a>
				</Link>
			</div>
		</Conditional>
		<div className='circular-categories-wrapper clearfix'>
			{cityCodes.map((cityCode, index) => (
				<HorizontalCards
					title={getCityDisplayName(citiesMap, cityCode)}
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
			))}
		</div>
	</div>
);

HorizontalCityCardList.propTypes = {
	cityCodes: PropTypes.instanceOf(List).isRequired,
	citiesMap: PropTypes.object.isRequired,
	paramLang: PropTypes.string,
	showMoreLink: PropTypes.string,
	imagesInView: PropTypes.number,
	showViewAll: PropTypes.bool,
};

export default HorizontalCityCardList;
