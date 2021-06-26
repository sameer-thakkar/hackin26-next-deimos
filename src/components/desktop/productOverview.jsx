import React from 'react';
import PropTypes from 'prop-types';
import BreadCrumb from '../common/breadCrumb';
import ProductRating from './productRating';
import ProductPageDescriptors from './productPageDescriptors';
import WishlistModal from './wishlistModal';
import WishlistHeart from './wishlistHeart';
import { getApiString } from 'Utils/urlUtils';
import { getSuffixNameFromTag } from 'Utils/productUtils';

const ProductOverview = ({
	product,
	params,
	disableTranslate,
	cookies,
	citiesMap,
}) => {
	const {
		id,
		collectionsFromRoot,
		name,
		reviewsDetails,
		allTags,
		city: { code: cityCode, displayName },
	} = product;
	const { lang } = params;
	const apiLang = getApiString(lang);
	const cityFeedLink = citiesMap.getIn([cityCode, 'urlSlugs', apiLang]);
	const linkTexts = [displayName].concat(
		collectionsFromRoot.map(category => category.get('displayName')).toJS(),
	);

	const linkUrls = [cityFeedLink].concat(
		collectionsFromRoot
			.map(category => category.getIn(['urlSlugs', apiLang]))
			.toJS(),
	);

	const className = disableTranslate ? 'notranslate' : '';
	const { reviewsCount, ratingsCount, averageRating } = reviewsDetails;
	const suffixProductName = getSuffixNameFromTag(allTags);
	return (
		<div className={`product-overview-wrapper-v2 ${className}`}>
			<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
			<div className='product-name-wrapper'>
				<h1 className='product-name'>{`${name}${suffixProductName}`}</h1>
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
	citiesMap: PropTypes.object.isRequired,
	disableTranslate: PropTypes.bool.isRequired,
	reviewSectionRef: PropTypes.any,
};

export default ProductOverview;
