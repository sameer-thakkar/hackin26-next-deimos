import React from 'react';
import styled from 'styled-components';

import withCookies from 'HOC/withCookies';

import { BookNowTravelLaterBanner } from 'Components/common/bookNowTravelLaterBanner';
import Conditional from 'Components/common/conditional';
import ProductPageDescriptors from 'Components/common/productPageDescriptors';

import { PeopleWatchingSvg } from 'Assets/svg/boosters';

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

import { strings } from 'Constants/strings';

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

type Props = {
	product?: any;
	cookies?: any;
	disableTranslate: boolean;
};

const ProductOverview = ({ product, cookies }: Props) => {
	const { reviewsDetails, name, currency, listingPrice, allTags } = product;

	const { averageRating, ratingsCount } = reviewsDetails;

	const peopleWatching = false;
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
			<ProductName>{`${name}${suffixProductName}`}</ProductName>
			<PriceRatingWrapper>
				<ProductPriceSection
					currency={currency}
					listingPrice={listingPrice}
				/>

				<Conditional if={ratingsCount > 0}>
					<ProductRating
						numRatings={ratingsCount}
						avgRating={averageRating}
						// @ts-expect-error TS(2769): No overload matches this call.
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

export default withCookies(ProductOverview);
