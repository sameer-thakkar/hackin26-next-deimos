import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import ProductRating from './productRating';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import ProductPageDescriptors from 'Components/common/productPageRevamped/productPageDescriptors';
// Utils
import { getSuffixNameFromTag } from 'Utils/productUtils';
import {
	trackEvent,
	getExperiencePageEventCommonProperties,
} from 'Utils/analytics';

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

	font-family: ${fonts.HALYARD.DISPLAY};
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	font-size: 3em;
	letter-spacing: 0.4px;
	color: ${colors.GREY['44']};
`;

const ProductOverview = ({
	product,
	disableTranslate,
	cookies,
	toggleShouldFireSectionViewedEvents,
}) => {
	const { id, name, reviewsDetails, allTags } = product;

	const className = disableTranslate ? 'notranslate' : '';
	const { reviewsCount, ratingsCount, averageRating } = reviewsDetails;
	const suffixProductName = getSuffixNameFromTag(allTags);

	const trackRatingsWidgetClicks = () => {
		trackEvent({
			eventName: 'Ratings Widget Clicked',
			...getExperiencePageEventCommonProperties(product),
		});
	};

	return (
		<ProductOverviewWrapper className={className}>
			<ProductNameWrapper>
				<ProductName
					className={'TC_product_name'}
				>{`${name}${suffixProductName}`}</ProductName>
			</ProductNameWrapper>
			{ratingsCount > 0 ? (
				<ProductRating
					reviewsCount={reviewsCount}
					numRatings={ratingsCount}
					avgRating={averageRating}
					trackRatingsWidgetClicks={trackRatingsWidgetClicks}
					toggleShouldFireSectionViewedEvents={
						toggleShouldFireSectionViewedEvents
					}
				/>
			) : null}
			<ProductPageDescriptors product={product} cookies={cookies} />
		</ProductOverviewWrapper>
	);
};

ProductOverview.propTypes = {
	params: PropTypes.object,
	product: PropTypes.object,
	citiesMap: PropTypes.object,
	disableTranslate: PropTypes.bool,
	reviewSectionRef: PropTypes.any,
};

export default ProductOverview;
