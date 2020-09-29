import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import CircularCategory from './circularCategory';
import {
	getCityDisplayName,
	getCityImage,
	getCityUrl,
	getCity,
	getCityPageHref,
} from 'Utils/cityUtils';
import Conditional from '../common/conditional';
import { strings } from 'Constants/strings';
import Link from 'next/link';
import LSpan from '../common/localizedTags/localizedSpan';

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
						<LSpan>{strings.CMN_SEE_ALL}</LSpan>
					</a>
				</Link>
			</div>
		</Conditional>
		<div className='circular-categories-wrapper clearfix'>
			{cityCodes.map((cityCode, index) => (
				<CircularCategory
					title={getCityDisplayName(citiesMap, cityCode)}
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

CircularCityList.propTypes = {
	cityCodes: PropTypes.instanceOf(List).isRequired,
	citiesMap: PropTypes.object.isRequired,
	paramLang: PropTypes.string,
	showMoreLink: PropTypes.string,
	imagesInView: PropTypes.number,
	showViewAll: PropTypes.bool,
};

export default CircularCityList;
