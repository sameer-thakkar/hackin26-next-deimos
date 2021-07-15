import React from 'react';
import PropTypes from 'prop-types';
import ProductCardComponent from 'Components/common/productCardComponent';
import { fromJS } from 'immutable';

const SearchProductCard = ({
	listingPrice,
	primaryCollection,
	clickUrl,
	clickEvent,
	className,
	imageURL,
	name,
	neighbourhood,
	cityName,
}) => {
	return (
		<ProductCardComponent
			searchCardData={fromJS({
				cityName,
				className,
				productURL: clickUrl,
				name,
				imageUrl: imageURL,
				listingPrice,
				primaryCollection,
				allTags: [],
				clickEvent,
				neighbourhood,
			})}
		/>
	);
};

SearchProductCard.propTypes = {
	className: PropTypes.string,
	cityName: PropTypes.string,
	category: PropTypes.object,
	neighbourhood: PropTypes.string,
	name: PropTypes.string,
	imageURL: PropTypes.string,
	clickUrl: PropTypes.string,
	listingPrice: PropTypes.object,
	clickEvent: PropTypes.func,
};

export default SearchProductCard;
