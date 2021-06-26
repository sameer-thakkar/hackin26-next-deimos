import React from 'react';
import { OrderedMap } from 'immutable';
import Link from 'next/link';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import ReviewElement from 'Components/common/productPageRevamped/reviewElement';
import { getReviewsPageUrl } from 'Utils/productUtils';
import Conditional from 'Components/common/conditional';
import RatingBar from 'Components/common/productPageRevamped/ratingBar';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import { Chevron } from 'Assets/commonSvgs';
import RatingsStarsAndAverage from 'Components/common/productPageRevamped/ratingsStarsAndAverage';

const Wrapper = styled.div`
	margin-bottom: 2rem;
`;

const Ratings = styled.div`
	padding: 2rem 0;
	display: flex;
	justify-content: space-between;
	border-bottom: 1px dashed ${colors.GREY.E2};
`;

const RatingsGraph = styled.div`
	font-weight: 400;
	padding-left: 4em;
	flex: 1 1 auto;
	max-width: 42rem;
	margin-right: 10%;
`;

const ReviewElementsWrapper = styled.div`
	width: 90%;
`;

const ShowMoreButton = styled.div`
	display: flex;
	align-items: center;
	margin: 2rem 0;

	text-align: center;
	cursor: pointer;

	color: ${colors.BEACH};
	font-family: ${fonts.HALYARD.DISPLAY};
	letter-spacing: 0.06rem;
	font-size: 1.8rem;

	svg {
		margin-left: 0.5rem;
		margin-bottom: -0.1rem;
		width: 1.2rem;
	}
`;

const ReviewSection = ({
	product,
	params,
	userReviews,
	collapsed,
	showCount: initialShowCount,
	totalReviews: totalReviewsCount,
}) => {
	const [showCount, setShowCount] = React.useState(initialShowCount || 3);
	const [paginationStep] = React.useState(20);

	const onShowMoreClick = () => {
		const count =
			showCount + paginationStep > userReviews.size
				? userReviews.size
				: showCount + paginationStep;
		setShowCount(count);
	};

	const getProcessedReviews = (showCount = 3) =>
		userReviews.slice(0, showCount);

	if (!product || !userReviews) {
		return null;
	}
	const { reviewsDetails } = product;
	const { ratingsCount, ratingsSplit, averageRating } = reviewsDetails;

	const ratingBarComps = [];

	new OrderedMap()
		.set('5', 0)
		.set('4', 0)
		.set('3', 0)
		.set('2', 0)
		.set('1', 0)
		.merge(ratingsSplit)
		.forEach((countStr, ratingStr) => {
			const rating = Number(ratingStr);
			const count = Number(countStr);

			if (rating === 0) {
				return;
			}
			ratingBarComps.push(
				<RatingBar
					key={rating}
					rating={rating}
					count={count}
					totalCount={ratingsCount}
				/>,
			);
		});

	const reviewSectionComps = getProcessedReviews(
		showCount,
	).map((userReview, index) => (
		<ReviewElement {...userReview.toJS()} key={index} />
	));

	const totalReviews = totalReviewsCount || userReviews.size;

	const reviewsPageUrl = getReviewsPageUrl({
		product,
		paramLang: params.lang,
	});

	return (
		<Wrapper>
			<Ratings>
				<RatingsStarsAndAverage
					ratingsCount={ratingsCount}
					averageRating={averageRating}
				/>

				<RatingsGraph>{ratingBarComps}</RatingsGraph>
			</Ratings>
			<ReviewElementsWrapper>{reviewSectionComps}</ReviewElementsWrapper>
			{collapsed ? (
				<Conditional if={showCount < totalReviews}>
					<Link
						as={reviewsPageUrl}
						href={`${
							params.lang ? `/[lang]` : ''
						}/reviews/[id][...slug]`}
					>
						<a target='_blank' rel='nofollow noreferrer noopener'>
							{/* prevent accordion collapse on click */}
							<ShowMoreButton onClick={e => e.stopPropagation()}>
								<LSpan>{strings.RP_SHOW_ALL_REVIEWS}</LSpan>
								<Chevron
									orientation='right'
									strokeColor={colors.BEACH}
								/>
							</ShowMoreButton>
						</a>
					</Link>
				</Conditional>
			) : (
				<Conditional if={showCount < totalReviews}>
					<ShowMoreButton onClick={onShowMoreClick}>
						<LSpan>
							{strings.formatString(
								strings.PPPR_LOAD_MORE,
								Math.min(
									paginationStep,
									totalReviews - showCount,
								),
							)}
						</LSpan>
						<Chevron
							orientation='right'
							strokeColor={colors.BEACH}
						/>
					</ShowMoreButton>
				</Conditional>
			)}
		</Wrapper>
	);
};

ReviewSection.propTypes = {
	product: PropTypes.object.isRequired,
	params: PropTypes.object.isRequired,
	userReviews: PropTypes.object,
	collapsed: PropTypes.bool,
	showCount: PropTypes.number,
	totalReviews: PropTypes.number,
};

export default ReviewSection;
