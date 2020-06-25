import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import CircularCategory from './circularCategory';
import CityUtils from 'Utils/cityUtils';
import Conditional from 'Components/core/common/conditional';
import { strings } from 'Constants/strings';
import Link from 'next/link';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

const CircularCityList = ({
	cityCodes,
	citiesMap,
	paramLang,
	imagesInView,
	showViewAll,
}) => (
	<div
		className={`circular-categories-container ${
			showViewAll ? 'view-all' : ''
		}`}
	>
		<Conditional if={showViewAll}>
			<div className='view-all-link-wrapper'>
				<Link prefetch={false} as={'/cities'} href='/cities'>
					<a className='view-all-link'>
						<LSpan>{strings.CMN_VIEW_ALL}</LSpan>
					</a>
				</Link>
			</div>
		</Conditional>
		<div className='circular-categories-wrapper clearfix'>
			{cityCodes.map((cityCode, index) => (
				<CircularCategory
					title={CityUtils.getCityDisplayName(citiesMap, cityCode)}
					imageURL={CityUtils.getCityImage(citiesMap, cityCode)}
					key={index}
					clickUrl={CityUtils.getCityUrl({
						city: CityUtils.getCity(citiesMap, cityCode),
						paramLang,
					})}
					hrefPage={`${paramLang ? '/[lang]' : ''}/cities/[city]`}
					renderImageInServer={index < (imagesInView || 0)}
				/>
			))}
		</div>
	</div>
);

CircularCityList.propTypes = {
	cityCodes: PropTypes.instanceOf(List).isRequired,
	citiesMap: PropTypes.object.isRequired,
	paramLang: PropTypes.string,
	showMoreLink: PropTypes.string,
	imagesInView: PropTypes.number,
	showViewAll: PropTypes.bool,
};

export default CircularCityList;
