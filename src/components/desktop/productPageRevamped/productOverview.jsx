import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import ProductRating from './productRating';
import WishlistModal from '../wishlistModal';
import WishListButton from './wishListButton';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import ProductPageDescriptors from 'Components/common/productPageRevamped/productPageDescriptors';
import { getSuffixNameFromTag } from 'Utils/productUtils';

const ProductOverviewWrapper = styled.div`
	margin: 3rem 0;
`;

const ProductNameWrapper = styled.div`
	display: flex;
	align-items: center;
	margin: 0.5em 0 0 0;
`;

const ProductName = styled.h1`
	display: flex;
	align-items: center;
	width: 90%;

	font-family: ${fonts.HALYARD_DISPLAY};
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	font-size: 3em;
	letter-spacing: 0.4px;
	color: ${colors.GREY['44']};
`;

const ProductOverview = ({
	product,
	disableTranslate,
	cookies,
	showFlexiCancellation,
}) => {
	const { id, name, reviewsDetails, allTags } = product;

	const className = disableTranslate ? 'notranslate' : '';
	const { reviewsCount, ratingsCount, averageRating } = reviewsDetails;
	const suffixProductName = getSuffixNameFromTag(allTags);

	return (
		<ProductOverviewWrapper className={className}>
			<ProductNameWrapper>
				<ProductName>{`${name}${suffixProductName}`}</ProductName>
				<WishListButton productId={id} showSaveText />
			</ProductNameWrapper>
			{ratingsCount > 0 ? (
				<ProductRating
					reviewsCount={reviewsCount}
					numRatings={ratingsCount}
					avgRating={averageRating}
				/>
			) : null}
			<ProductPageDescriptors
				product={product}
				cookies={cookies}
				showFlexiCancellation={showFlexiCancellation}
			/>
			<WishlistModal />
		</ProductOverviewWrapper>
	);
};

ProductOverview.propTypes = {
	product: PropTypes.object.isRequired,
	disableTranslate: PropTypes.bool.isRequired,
	showFlexiCancellation: PropTypes.bool,
};

export default ProductOverview;
