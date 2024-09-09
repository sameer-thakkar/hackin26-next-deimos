import React, { useEffect, useMemo, useRef } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { generateRandomArray } from 'Utils/gen';

import { HEART_URL } from 'Constants/constants';

import { REVIEWS_DATA } from 'Static/labels/reviewsLabels/english';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import ReviewCard from '../common/globalCustomerReviewCard';
import LH1 from '../common/localizedTags/localizedHeading1';
import { TrackScrollIntoView } from '../common/trackInViewWrapper';

const StyledContainer = styled.div`
	position: relative;
	width: 100%;
	height: 744px;
	background-color: #130d1a;
	overflow: hidden;
	padding: 2rem 0;
`;

const StyledReviewsGrid = styled.section`
	position: relative;
	z-index: 1;
	width: auto;
	max-height: 100%;
`;
const Slider = styled.div`
	display: flex;
	overflow-x: scroll;
	flex-wrap: nowrap;
	padding-left: 1.5rem;

	width: 100%;
	height: auto;
	-webkit-overflow-scrolling: touch;

	-ms-overflow-style: none; /* Internet Explorer 10+ */
	scrollbar-width: none; /* Firefox */

	&::-webkit-scrollbar {
		display: none;
	}
`;

const StyledBgBlob = styled.div<{ $color: String }>`
	position: absolute;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	filter: blur(160px);
	opacity: 0.3;
	z-index: 0;

	background: ${({ $color }) => `
        radial-gradient(
            12.5rem 12.5rem at 27% 27%,
            ${$color} 0%,
			${$color} 50%,
            rgba(255, 255, 255, 0) 50%
        ),
        radial-gradient(
            15rem 15rem at 80% 90%,
            ${$color} 0%,
			${$color} 50%,
			rgba(255, 255, 255, 0) 50%
		)`};
`;
const StyledHeadingContainer = styled.div`
	display: flex;
	justify-content: space-between;
	padding: 0 1.5rem;
	margin-bottom: 2rem;

	h1 {
		color: ${colors.WHITE};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}
`;
const LottieContainer = styled.div`
	display: inline-block;
	margin-left: 0.625rem;
	max-width: 2.25rem;
`;

const ReviewsSection = ({ onScrollIntoView }: any) => {
	const slider = useRef(null);
	const lottieContainerRef = useRef(null);
	const shuffledReviews = useMemo(
		() =>
			generateRandomArray(19)
				.slice(10)
				.map(reviewIndex => REVIEWS_DATA[reviewIndex]),
		[],
	);
	useEffect(() => {
		if (!lottieContainerRef.current) return;
		import('lottie-web').then(lottieWebInstance => {
			// @ts-expect-error
			if (lottieContainerRef?.current?.children?.length) return;
			lottieWebInstance.default.loadAnimation({
				autoplay: true,
				loop: true,
				path: HEART_URL,
				// @ts-expect-error
				container: lottieContainerRef.current,
			});
		});
	}, []);

	return (
		<TrackScrollIntoView callback={onScrollIntoView}>
			<StyledContainer className='core-section-header-container'>
				<StyledReviewsGrid>
					<StyledHeadingContainer>
						<LH1>
							Millions love <br /> heading out with us
						</LH1>
						<LottieContainer ref={lottieContainerRef} role='none' />
					</StyledHeadingContainer>

					<Slider ref={slider}>
						{shuffledReviews.map(reviewData => {
							const {
								bookingID,
								experienceImageUrl,
								customerName,
								rating,
								content,
								tourGroupId,
								customerCountry,
								customerCountryCode,
								tourGroupName,
								customerProfile,
								directUrl,
							} = reviewData;
							return (
								<div key={bookingID} style={{ width: 404 }}>
									<ReviewCard
										isMobile={true}
										experienceName={tourGroupName}
										imageUrl={experienceImageUrl}
										customerProfile={customerProfile}
										customerName={customerName}
										customerCountry={customerCountry}
										customerCountryCode={
											customerCountryCode
										}
										rating={rating}
										content={content}
										tourGroupId={tourGroupId}
										directUrl={directUrl}
									/>
								</div>
							);
						})}
					</Slider>
				</StyledReviewsGrid>
				<StyledBgBlob $color={'#FF007A'} />
			</StyledContainer>
		</TrackScrollIntoView>
	);
};

export default ReviewsSection;
