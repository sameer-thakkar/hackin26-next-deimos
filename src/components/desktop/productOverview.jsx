import React from 'react';
import PropTypes from 'prop-types';
import BreadCrumb from '../common/breadCrumb';
import ProductRating from './productRating';
import ProductPageDescriptors from './productPageDescriptors';
import WishlistModal from './wishlistModal';
import WishlistHeart from './wishlistHeart';
import { getBaseUrl, getCityFeedLink } from 'Utils/urlUtils';

const ProductOverview = ({ product, params, disableTranslate, cookies }) => {
	const {
		id,
		categoriesFromRoot,
		name,
		reviewsDetails,
		city: { code: cityCode, displayName },
	} = product;
	const { lang } = params;
	const cityFeedLink = getCityFeedLink(cityCode);
	const langPrefix = lang ? `/${lang}` : '';
	const linkTexts = [displayName].concat(
		categoriesFromRoot.map(category => category.get('displayName')).toJS(),
	);
	const linkUrl = category =>
		`${getBaseUrl()}${langPrefix}/category/${category.get(
			'id',
		)}/${category.get('urlSlug')}`;

	const linkUrls = [cityFeedLink].concat(
		categoriesFromRoot.map(category => linkUrl(category)).toJS(),
	);
	const className = disableTranslate ? 'notranslate' : '';
	const { reviewsCount, ratingsCount, averageRating } = reviewsDetails;
	return (
		<div className={`product-overview-wrapper-v2 ${className}`}>
			<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
			<div className='product-name-wrapper'>
				<h1 className='product-name'>{name}</h1>
				<WishlistHeart productId={id} strokeSymbolId='grey-stroke' />
			</div>
			{ratingsCount > 0 ? (
				<ProductRating
					reviewsCount={reviewsCount}
					numRatings={ratingsCount}
					avgRating={averageRating}
				/>
			) : null}
			<ProductPageDescriptors product={product} cookies={cookies} />
			<WishlistModal />
		</div>
	);
};

ProductOverview.propTypes = {
	params: PropTypes.object.isRequired,
	product: PropTypes.object.isRequired,
	disableTranslate: PropTypes.bool.isRequired,
	reviewSectionRef: PropTypes.any,
};

export default ProductOverview;
