import React from 'react';
import PropTypes from 'prop-types';
import ProductCardComponent from 'Components/common/productCardComponent';
import { fromJS } from 'immutable';

const SearchProductCard = ({
	listingPrice,
	category,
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
				primaryCollection: category,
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
	name: PropTypes.string.isRequired,
	imageURL: PropTypes.string.isRequired,
	clickUrl: PropTypes.string.isRequired,
	listingPrice: PropTypes.object,
	clickEvent: PropTypes.func,
};

export default SearchProductCard;
