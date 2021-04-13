import React from 'react';
import withCookies from 'HOC/withCookies';
import PropTypes from 'prop-types';
import ProductRating from './productRating';
import ProductPageDescriptors from './productPageDescriptors';
import Conditional from '../common/conditional';
import { strings } from 'Constants/strings';
import ProductPriceSection from './productPriceSection';

import { PeopleWatchingSvg } from 'Assets/svg/boosters';
import { getSuffixNameFromTag } from 'Utils/productUtils';

const ProductOverview = ({ product, cookies }) => {
	const {
		reviewsDetails,
		name,
		reviewSectionRef,
		currency,
		listingPrice,
		discountedFuturesListingPrice,
		allTags,
	} = product;
	let filteredListingPrice = listingPrice;
	let normalFinalPrice = Number.MAX_SAFE_INTEGER;
	if (listingPrice) {
		const { finalPrice } = listingPrice;
		normalFinalPrice = finalPrice;
	}
	if (discountedFuturesListingPrice) {
		const {
			finalPrice: discountedFuturePrice,
		} = discountedFuturesListingPrice;
		if (Number(normalFinalPrice) > Number(discountedFuturePrice)) {
			filteredListingPrice = discountedFuturesListingPrice;
		}
	}
	const { averageRating, ratingsCount } = reviewsDetails;
	const peopleWatching = false;
	let priceLength = 0;
	if (filteredListingPrice) {
		const { finalPrice } = filteredListingPrice;
		if (finalPrice) {
			priceLength = String(finalPrice).length;
		}
	}
	const suffixProductName = getSuffixNameFromTag(allTags);
	return (
		<div className='product-overview-wrapper-v2'>
			<div
				className={`product-description-wrapper ${
					priceLength > 4 ? 'columnize' : ''
				}`}
			>
				<div className='name-rating-wrapper'>
					<div className='product-name-wrapper'>
						<h1 className='product-name'>{`${name}${suffixProductName}`}</h1>
					</div>
				</div>
			</div>

			<div className='product-price-rating-wrapper'>
				<ProductPriceSection
					currency={currency}
					listingPrice={filteredListingPrice}
				/>
				<Conditional if={ratingsCount > 0}>
					<ProductRating
						reviewSectionRef={reviewSectionRef}
						numRatings={ratingsCount}
						avgRating={averageRating}
					/>
				</Conditional>
			</div>
			{peopleWatching ? (
				<p className='cvr-boosters people-watching'>
					<PeopleWatchingSvg />
					{`${peopleWatching} ${strings.CVRB.PEOPLE_WATCHING}`}
				</p>
			) : null}
			<ProductPageDescriptors product={product} cookies={cookies} />
		</div>
	);
};

ProductOverview.propTypes = {
	product: PropTypes.object.isRequired,
	cookies: PropTypes.object,
	params: PropTypes.object.isRequired,
	disableTranslate: PropTypes.bool.isRequired,
	reviewSectionRef: PropTypes.any,
};

export default withCookies(ProductOverview);
