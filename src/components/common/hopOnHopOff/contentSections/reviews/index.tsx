import { useEffect, useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import { RatingsAverage } from 'Components/common/ratingsStarsAndAverage';
import ReviewSectionDesktop from 'Components/desktop/reviewSection';
import CustomHeader from 'Components/mobile/customHeader';
import ReviewSectionMobile from 'Components/mobile/reviewSection';
import SimpleHeader from 'Components/mobile/simpleHeader';

import { Chevron } from 'Assets/commonSvgs';

import { truncateNumber } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import {
	getReviewsFromStore,
	getReviewsWithImageUrls,
} from 'Utils/reviewUtils';
import { getCurrentLanguageCode, getProduct } from 'Utils/stateUtils';

import type { TReview } from 'ReduxTypes/review';

import { REVIEW_SECTION_HASH } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const ReviewSectionWrapper = styled.div<{ $showHoHoExperimentV2?: boolean }>`
	.title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}

	.review-banner {
		z-index: 0;
	}

	@media (max-width: 768px) {
		padding-bottom: 80px;
		.title {
			${({ $showHoHoExperimentV2 }) =>
				$showHoHoExperimentV2
					? `
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		`
					: `
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		`}
		}

		${RatingsAverage} {
			font-weight: 400 !important;
		}
	}
`;
const ContentOverlayWrapper = styled.div`
	display: flex;
	flex-direction: column;
	height: 100%;
	overflow: hidden;
`;

const ContentOverlay = styled.div`
	position: fixed;
	height: 100%;
	width: 100%;
	top: 0;
	margin-left: -1rem;
	z-index: 1100;
	background: ${colors.WHITE};

	.header-title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

const OverlayBodyContainer = styled.div`
	flex: 1;
	overflow: hidden;
	overflow-y: scroll;
`;

const ReviewOverlayWrapper = styled.div`
	padding: 0 1.5rem 1.5rem;
	z-index: 101;
	background-color: white;
`;

interface HopOnHopOffReviewsSectionProps {
	showHopOnHopOffRevampExperiment?: boolean;
	tgid: number;
	showHoHoExperimentV2?: boolean;
}

const HopOnHopOffReviewsSection = ({
	showHopOnHopOffRevampExperiment,
	tgid,
	showHoHoExperimentV2,
}: HopOnHopOffReviewsSectionProps) => {
	const { query, asPath, push, back } = useRouter();
	const product = useSelector(state => getProduct(state, tgid));
	const [shouldShowAllReviewsOverlay, setShouldShowAllReviewsOverlay] =
		useState(false);
	const currentLanguage = useSelector(state => getCurrentLanguageCode(state));

	const { reviewsDetails, topReviews } = product;
	const {
		averageRating,
		reviewsCount,
		showRatings,
		reviewCountries,
		ratingsSplit,
		ratingsCount,
	} = reviewsDetails;

	const allReviews = useSelector<RootStateOrAny>(state =>
		getReviewsFromStore(state?.reviewStore, tgid),
	) as TReview[];

	const isMobile = !PlatformUtils.isDesktop();

	useEffect(() => {
		if (!isMobile) return;
		// when someone uses OS back mechanism instead of clicking our back icon
		if (asPath.includes(REVIEW_SECTION_HASH)) {
			setShouldShowAllReviewsOverlay(true);
		} else {
			document.body.style.overflowY = 'auto';
			setShouldShowAllReviewsOverlay(false);
		}
	}, [asPath, isMobile]);

	if (!(showRatings && topReviews && topReviews.length > 0)) return null;

	const onShowAllReviews = () => {
		// hide scroll of content behind overlay
		document.body.style.overflowY = 'hidden';
		const currentURL = new URL(asPath, window.location.origin);
		currentURL.hash = REVIEW_SECTION_HASH;
		push(currentURL.toString(), currentURL.toString(), {
			shallow: true,
			scroll: false,
		});
		setShouldShowAllReviewsOverlay(true);
	};

	const closeAllReviewsOverlay = () => {
		back();
		setShouldShowAllReviewsOverlay(false);
	};
	const kFormattedRatingsCount = truncateNumber(ratingsCount);

	const ReviewSection = isMobile ? ReviewSectionMobile : ReviewSectionDesktop;
	const allReviewsOfUsers = getReviewsWithImageUrls(allReviews);

	const renderReviewSection = () => {
		if (showHopOnHopOffRevampExperiment) {
			return (
				<ReviewSection
					product={product}
					trackShowMoreReviewsClicks={true}
					params={query}
					userReviews={allReviewsOfUsers}
					reviewCountries={reviewCountries}
					averageRating={averageRating}
					showCount={5}
					compactHeader
					ratingsSplit={ratingsSplit ?? {}}
					ratingsCount={ratingsCount}
					totalReviews={reviewsCount}
				/>
			);
		}

		return (
			<ReviewSection
				onShowMoreClick={onShowAllReviews}
				product={product}
				collapsed
				reviewsCount={reviewsCount}
				trackShowMoreReviewsClicks={true}
				params={query}
				userReviews={getReviewsWithImageUrls(product?.topReviews)}
				reviewCountries={reviewCountries}
				averageRating={averageRating}
				showCount={5}
				compactHeader
				ratingsSplit={ratingsSplit ?? {}}
				ratingsCount={ratingsCount}
				currentLanguage={currentLanguage}
			/>
		);
	};

	return (
		<>
			<ReviewSectionWrapper
				id='Ratings & Reviews'
				data-tab-name={strings.PPRS_RATINGS_AND_REVIEWS}
				className='tab-detail-section'
				$showHoHoExperimentV2={showHoHoExperimentV2}
			>
				<Conditional if={shouldShowAllReviewsOverlay}>
					<ContentOverlay>
						<ContentOverlayWrapper>
							<CustomHeader
								onSVGClick={closeAllReviewsOverlay}
								icon={<Chevron orientation='left' />}
							>
								<SimpleHeader
									className='header-title'
									text={strings.formatString(
										strings.REVIEWS.plural +
											` (${kFormattedRatingsCount})`,
									)}
								/>
							</CustomHeader>
							<OverlayBodyContainer>
								<ReviewOverlayWrapper>
									<ReviewSection
										userReviews={allReviewsOfUsers}
										averageRating={averageRating}
										collapsed={false}
										compactHeader
										reviewsCount={reviewsCount}
										ratingsCount={ratingsCount}
										ratingsSplit={ratingsSplit}
										reviewCountries={reviewCountries}
										showSortOption={true}
										sortType={strings.MOST_RELEVANT}
										product={product}
										currentLanguage={currentLanguage}
									/>
								</ReviewOverlayWrapper>
							</OverlayBodyContainer>
						</ContentOverlayWrapper>
					</ContentOverlay>
				</Conditional>
				<div className='title'>{strings.PPRS_RATINGS_AND_REVIEWS}</div>
				<Conditional
					if={showRatings && topReviews && topReviews.length > 0}
				>
					{renderReviewSection()}
				</Conditional>
			</ReviewSectionWrapper>
		</>
	);
};

export default HopOnHopOffReviewsSection;
