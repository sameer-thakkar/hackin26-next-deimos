import React, { useEffect, useMemo, useRef, useState } from 'react';
import styled from 'styled-components';

// @ts-expect-error
import { getFontDetailsByLabel } from '@headout/aer';

import { ChevronRightSvg } from 'Assets/svg/feedPage/ChevronRightSvg';

import { generateRandomArray } from 'Utils/gen';

import { HEART_URL } from 'Constants/constants';

import { REVIEWS_DATA } from 'Static/labels/reviewsLabels/english';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import ReviewCard from '../common/globalCustomerReviewCard';
import LH1 from '../common/localizedTags/localizedHeading1';
import SliderWrapper from '../common/slickWrapper/slider';
import { TrackScrollIntoView } from '../common/trackInViewWrapper';

const StyledContainer = styled.div`
	position: relative;
	width: 100%;
	background-color: #130d1a;
	overflow: hidden;
`;

const StyledReviewsGrid = styled.section`
	position: relative;
	z-index: 1;
	display: grid;
	grid-template-areas: 'heading carousel' 'controls carousel';
	grid-template-columns: 41rem 3fr;
	grid-template-rows: 26rem 1fr;
	padding: 6rem 0;
	width: 100%;
	max-width: 120rem;
	max-height: 100%;
	margin: 0 auto;
	overflow-x: visible;
`;
const StyledReviewsSection = styled.div`
	grid-area: carousel;
	max-width: 200rem;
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
			36rem 36rem at 50% 15%,
			${$color} 0%,
			${$color} 50%,
			rgba(255, 255, 255, 0) 50%
		),
		radial-gradient(
			36rem 36rem at 85% 70%,
			${$color} 0%,
			${$color} 50%,
			rgba(255, 255, 255, 0) 50%
		)`};
`;
const StyledGradientEdge = styled.div`
	position: absolute;
	top: 0;
	right: 0;
	bottom: 0;
	width: 100px;
	height: 100%;
	z-index: 10;

	background: linear-gradient(270deg, #222222 0%, rgba(34, 34, 34, 0) 100%);
`;
const StyledHeadingContainer = styled.div`
	max-width: 39rem;
	grid-area: heading;
	align-self: flex-end;
	h1 {
		color: ${colors.WHITE};
		${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_LARGE)};
	}
	svg {
		display: inline-block;
		max-width: 4.2rem;
		margin-left: 1rem;
	}
`;
const StyledCarouselControls = styled.div`
	display: flex;
	gap: 3.4rem;
	margin-top: 4.2rem;
	grid-area: controls;

	:first-child {
		margin-right: 1rem;
	}
`;
export const StyledArrowButton = styled.button`
	@media (max-width: 768px) {
		display: none;
	}
	width: 5.6rem;
	height: 5.6rem;
	border-radius: 50%;
	display: flex;
	justify-content: center;
	align-items: center;
	cursor: pointer;

	background: #2e1f40;
	box-shadow: 0 2px 5px 0 rgba(0, 0, 0, 0.15);

	svg {
		width: 2.4rem;
		height: 2.4rem;
		stroke: ${colors.WHITE};
		transition: all 0.2s ease-in-out 0s;
	}

	&.disabled {
		display: none;
	}

	&.prev-button {
		right: initial;

		svg {
			transform: translateX(-50%);
			transform: rotate(180deg);
		}
	}

	&:hover {
		&:not(.flat-arrows) {
			box-shadow: 0 3px 10px 0 rgba(0, 0, 0, 0.2);
		}
	}
`;
const LottieContainer = styled.div`
	display: inline-block;
	max-width: 4.2rem;
	margin-left: 1rem;
`;

type Props = {
	lang?: string;
	onScrollIntoView: (ref: any) => void;
};

const ReviewsSection = ({ onScrollIntoView }: Props) => {
	const [currentIndex, setCurrentIndex] = useState(0);
	const slider = useRef(null);
	const sliderContainer = useRef(null);
	const lottieContainerRef = useRef(null);
	const shuffledReviews = useMemo(
		() =>
			generateRandomArray(19)
				.slice(10)
				.map(reviewIndex => REVIEWS_DATA[reviewIndex]),
		[],
	);
	const slidesCount = shuffledReviews.length;

	useEffect(() => {
		if (!lottieContainerRef.current) return;
		import('lottie-web').then(lottieWebInstance => {
			// @ts-expect-error
			if (lottieContainerRef?.current?.children.length) return;
			lottieWebInstance.default.loadAnimation({
				autoplay: true,
				loop: true,
				path: HEART_URL,
				// @ts-expect-error
				container: lottieContainerRef.current,
			});
		});
	}, []);

	const sliderSettings = {
		dots: false,
		infinite: true,
		centerMode: false,
		swipe: false,
		speed: 400,
		initialSlide: 0,
		lazyLoad: false,
		arrows: false,
		rtl: false,
		afterChange: (index: number) => setCurrentIndex(index),
		variableWidth: true,
		responsive: [
			{
				breakpoint: 3200,
				settings: {
					slidesToShow: 2,
					slidesToScroll: 1,
				},
			},
			{
				breakpoint: 1800,
				settings: {
					slidesToShow: 2,
					slidesToScroll: 1,
				},
			},
			{
				breakpoint: 1440,
				settings: {
					slidesToShow: 2,
					slidesToScroll: 1,
				},
			},
			{
				breakpoint: 1024,
				settings: {
					slidesToShow: 2,
					slidesToScroll: 1,
				},
			},
			{
				breakpoint: 600,
				settings: {
					slidesToShow: 1,
					slidesToScroll: 1,
					initialSlide: 2,
				},
			},
			{
				breakpoint: 480,
				settings: {
					slidesToShow: 1,
					slidesToScroll: 1,
				},
			},
		],
	};
	const prevHandler = () => {
		let newIndex;
		// @ts-expect-error
		slider?.current?.slickPrev();
		if (currentIndex === 0) newIndex = slidesCount - 1;
		else newIndex = currentIndex - 1;
		setCurrentIndex(newIndex);
	};
	const nextHandler = () => {
		let newIndex;
		// @ts-expect-error
		slider?.current?.slickNext();
		if (currentIndex === slidesCount - 1) newIndex = 0;
		else newIndex = currentIndex + 1;
		setCurrentIndex(newIndex);
	};

	return (
		<TrackScrollIntoView callback={onScrollIntoView}>
			<StyledContainer className='core-section-header-container'>
				<StyledReviewsGrid>
					<StyledHeadingContainer>
						<LH1>
							Millions <br />
							love heading out with us
							<LottieContainer ref={lottieContainerRef} />
						</LH1>
					</StyledHeadingContainer>
					<StyledCarouselControls>
						<StyledArrowButton
							onClick={prevHandler}
							className='prev-button'
						>
							<ChevronRightSvg />
						</StyledArrowButton>
						<StyledArrowButton onClick={nextHandler}>
							<ChevronRightSvg />
						</StyledArrowButton>
					</StyledCarouselControls>

					<StyledReviewsSection ref={sliderContainer}>
						<SliderWrapper ref={slider} {...sliderSettings}>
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
								} = reviewData;

								return (
									<div key={bookingID} style={{ width: 404 }}>
										<ReviewCard
											isMobile={false}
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
										/>
									</div>
								);
							})}
						</SliderWrapper>
					</StyledReviewsSection>
				</StyledReviewsGrid>
				<StyledGradientEdge />
				<StyledBgBlob $color={colors.DARK_BLOB_BG} />
			</StyledContainer>
		</TrackScrollIntoView>
	);
};

export default ReviewsSection;
