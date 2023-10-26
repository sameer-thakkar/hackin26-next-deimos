import React from 'react';
import styled from 'styled-components';

import withCookies from 'HOC/withCookies';

import { BookNowTravelLaterBanner } from 'Components/common/bookNowTravelLaterBanner';
import Conditional from 'Components/common/conditional';
import ProductPageDescriptors from 'Components/common/productPageDescriptors';

import {
	getExperiencePageEventCommonProperties,
	trackEvent,
} from 'Utils/analytics';
import { isTourGroupOpenDated } from 'Utils/bookingFlowUtils';
import {
	getPrimaryCollectionId,
	getSuffixNameFromTag,
	shouldUseSuffixWithHypen,
} from 'Utils/productUtils';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

import ProductPriceSection from './productPriceSection';
import ProductRating from './productRating';

const ProductName = styled.h1`
	font-family: ${fonts.HALYARD.DISPLAY};
	font-size: 2.1rem;
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	letter-spacing: 0.08rem;
	line-height: 2.8rem;
	color: ${colors.GREY['44']};

	margin: 0 0 1.2rem;
`;

const PriceRatingWrapper = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: flex-end;
`;

type Props = {
	isRedesignedExperiment: boolean;
	product?: any;
	cookies?: any;
};

const ProductOverview = ({
	product,
	// @ts-expect-error TS(6133): 'cookies' is declared but its value is never read.
	cookies,
	isRedesignedExperiment,
}: Props) => {
	const { reviewsDetails, name, currency, listingPrice, allTags } = product;
	const { averageRating, ratingsCount } = reviewsDetails;

	const primaryCollectionId = getPrimaryCollectionId(product);
	const suffixProductName = getSuffixNameFromTag(
		allTags,
		shouldUseSuffixWithHypen(primaryCollectionId),
	);

	const trackRatingsWidgetClicks = () => {
		trackEvent({
			eventName: 'Ratings Widget Clicked',
			...getExperiencePageEventCommonProperties(product),
		});
	};

	return (
		<>
			<Conditional if={!isRedesignedExperiment}>
				<ProductName>
					{name}
					{suffixProductName}
				</ProductName>
				<PriceRatingWrapper>
					<ProductPriceSection
						currency={currency}
						listingPrice={listingPrice}
					/>

					<Conditional if={ratingsCount > 0}>
						<ProductRating
							numRatings={ratingsCount}
							avgRating={averageRating}
							trackRatingsWidgetClicks={trackRatingsWidgetClicks}
						/>
					</Conditional>
				</PriceRatingWrapper>
			</Conditional>

			<Conditional if={isTourGroupOpenDated(product)}>
				<BookNowTravelLaterBanner />
			</Conditional>

			<ProductPageDescriptors
				product={product}
				className={isRedesignedExperiment ? 'no-margin' : ''}
			/>
		</>
	);
};

export default withCookies(ProductOverview);
