import React from 'react';
import withCookies from 'HOC/withCookies';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import ProductRating from './productRating';
import Conditional from 'Components/common/conditional';
import ProductPageDescriptors from 'Components/common/productPageRevamped/productPageDescriptors';
import ProductPriceSection from './productPriceSection';
import { BookNowTravelLaterBanner } from 'Components/common/productPageRevamped/bookNowTravelLaterBanner';

import {
	checkIfWanderfestDropProduct,
	getSuffixNameFromTag,
} from 'Utils/productUtils';
import { PeopleWatchingSvg } from 'Assets/svg/boosters';
import { strings } from 'Constants/strings';
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';
// Utils
import {
	trackEvent,
	getExperiencePageEventCommonProperties,
} from 'Utils/analytics';
import { isTourGroupOpenDated } from 'Utils/bookingFlowUtils';

const ProductName = styled.h1`
	font-family: ${fonts.HALYARD.DISPLAY};
	font-size: 2.1rem;
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	letter-spacing: 0.08rem;
	line-height: 2.8rem;
	color: ${colors.GREY['44']};

	margin: 0 0 2rem;
`;

const PriceRatingWrapper = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: flex-end;
`;

const CVRBoosters = styled.p`
	font-size: 1.4em;
	margin: 0.7em 0 0.3em 0;
	display: flex;
	align-items: center;

	svg {
		width: 1.6rem;
		height: 1.6rem;
		margin-right: 1rem;
	}

	.people-watching {
		color: ${colors.PURPS};
		font-weight: 500;
	}
`;

const ProductOverview = ({ product, cookies }) => {
	const {
		reviewsDetails,
		name,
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
		const { finalPrice: discountedFuturePrice } =
			discountedFuturesListingPrice;

		if (Number(normalFinalPrice) > Number(discountedFuturePrice)) {
			filteredListingPrice = discountedFuturesListingPrice;
		}
	}

	const { averageRating, ratingsCount } = reviewsDetails;

	const peopleWatching = false;
	const suffixProductName = getSuffixNameFromTag(allTags);

	const trackRatingsWidgetClicks = () => {
		trackEvent({
			eventName: 'Ratings Widget Clicked',
			...getExperiencePageEventCommonProperties(product),
		});
	};

	const isInventoryAvailable = Boolean(listingPrice);
	const isWanderfestDropProduct = checkIfWanderfestDropProduct(product.id);
	const prefixProductName =
		isWanderfestDropProduct && !isInventoryAvailable
			? strings.WANDERFEST.EXPERIENCE_PAGE.SOLD_OUT_PRODUCT_PREFIX
			: '';

	return (
		<>
			<ProductName>{`${prefixProductName}${name}${suffixProductName}`}</ProductName>
			<PriceRatingWrapper>
				<ProductPriceSection
					currency={currency}
					listingPrice={filteredListingPrice}
				/>
				<Conditional if={ratingsCount > 0}>
					<ProductRating
						numRatings={ratingsCount}
						avgRating={averageRating}
						trackRatingsWidgetClicks={trackRatingsWidgetClicks}
					/>
				</Conditional>
			</PriceRatingWrapper>
			<Conditional if={isTourGroupOpenDated(product)}>
				<BookNowTravelLaterBanner />
			</Conditional>

			{peopleWatching ? (
				<CVRBoosters className='people-watching'>
					<PeopleWatchingSvg />
					{`${peopleWatching} ${strings.CVRB.PEOPLE_WATCHING}`}
				</CVRBoosters>
			) : null}
			<ProductPageDescriptors product={product} cookies={cookies} />
		</>
	);
};

ProductOverview.propTypes = {
	product: PropTypes.object,
	cookies: PropTypes.object,
	disableTranslate: PropTypes.bool.isRequired,
};

export default withCookies(ProductOverview);
