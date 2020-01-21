import React from 'react';
import { Cookies, withCookies } from 'react-cookie';
import PropTypes from 'prop-types';
import ProductRating from './productRating';
import ProductPageDescriptors from './productPageDescriptors';
import EmbedSvg from 'Components/core/common/embedSVG';
import Conditional from 'Components/core/common/conditional';
import { strings } from 'Constants/strings';
import BoostersSvg from '../../../static/svg/boosters';
import ProductPriceSection from 'Components/mobile/productPriceSection';

const ProductOverviewSection = ({ product }) => {
	const {
		reviewsDetails,
		name,
		reviewSectionRef,
		currency,
		listingPrice,
	} = product;
	const { averageRating, ratingsCount } = reviewsDetails;
	const peopleWatching = false;
	let priceLength = 0;
	if (listingPrice) {
		const { finalPrice } = listingPrice;
		if (finalPrice) {
			priceLength = String(finalPrice).length;
		}
	}
	return (
		<div className='product-overview-wrapper-v2'>
			<div
				className={`product-description-wrapper ${
					priceLength > 4 ? 'columnize' : ''
				}`}
			>
				<div className='name-rating-wrapper'>
					<div className='product-name-wrapper'>
						<h1 className='product-name'>{name}</h1>
					</div>
					<Conditional if={ratingsCount > 0}>
						<ProductRating
							reviewSectionRef={reviewSectionRef}
							numRatings={ratingsCount}
							avgRating={averageRating}
						/>
					</Conditional>
				</div>
				<ProductPriceSection
					currency={currency}
					listingPrice={listingPrice}
				/>
			</div>
			{peopleWatching ? (
				<p className='cvr-boosters people-watching'>
					<EmbedSvg path={BoostersSvg} symbolID='people-watching' />
					{`${peopleWatching} ${strings.CVRB.PEOPLE_WATCHING}`}
				</p>
			) : null}
			<ProductPageDescriptors product={product} />
		</div>
	);
};

ProductOverviewSection.propTypes = {
	product: PropTypes.object.isRequired,
	cookies: PropTypes.instanceOf(Cookies),
	params: PropTypes.object.isRequired,
	disableTranslate: PropTypes.bool.isRequired,
	reviewSectionRef: PropTypes.any,
};

const ProductOverview = withCookies(ProductOverviewSection);

export default ProductOverview;
