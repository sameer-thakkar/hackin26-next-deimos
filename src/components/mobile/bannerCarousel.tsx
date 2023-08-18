import React, { forwardRef, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import styled from 'styled-components';

import { Paginator } from 'Components/common/slickWrapper/paginator';
import Banner from 'Components/mobile/banner';

import { getBanners } from 'Utils/stateUtils';

import { BANNERS_PLATFORM } from 'Constants/constants';

const SlickSlider = dynamic(() => import('Components/common/slickSlider'));

const Slider = forwardRef(function Slider(props, ref) {
	// @ts-expect-error TS(2786): 'SlickSlider' cannot be used as a JSX component.
	return <SlickSlider {...props} sliderRef={ref} />;
});

const slideWidth = 34.3,
	paddingX = 0.4;

const SliderWrapper = styled.div<{
	noOfSlides?: number;
	isSingleBanner?: boolean;
}>`
	position: relative;
	margin-top: 0.4rem;
	height: 40rem;

	.slick-slide > div {
		padding: 0 ${paddingX}rem;
	}

	.slick-track {
		display: inline-flex;
		background-size: cover;
		background-position: center;
		transform: translate3d(
			calc(
				-${slideWidth + 2 * paddingX}rem * ${({ noOfSlides }) =>
						noOfSlides} + ((100vw - ${slideWidth + 2 * paddingX}rem) /
							2)
			),
			0,
			0
		);
	}

	.banner-image {
		width: ${slideWidth}rem !important;
		height: 40rem;
		margin: ${({ isSingleBanner }) => (isSingleBanner ? 'auto' : '0')};
		background-size: cover;
		background-position: center;
		position: relative;
		width: ${slideWidth}rem;
		border-radius: 1.2rem;
		overflow: hidden;
		isolation: isolate;

		img {
			border-radius: 1.2rem;
			object-fit: cover;
		}
	}

	.slick-list {
		overflow: hidden !important;
	}

	.video-container {
		height: 100%;
		img,
		video {
			width: 100%;
			border-radius: 1.2rem;
			object-fit: cover;
		}
		img {
			height: 50rem;
		}
		&::after {
			content: '';
			position: absolute;
			z-index: 0;
			top: 0;
			left: 0;
			right: 0;
			bottom: 0;
			width: 100%;
			height: 100%;
			background: linear-gradient(
				155.27deg,
				rgba(0, 0, 0, 0.95) 2.2%,
				rgba(0, 0, 0, 0) 85.02%
			);
		}
	}

	div[aria-hidden='true'] a[href] {
		visibility: hidden;
	}
`;

type Props = {
	cityDisplayName: string;
};

const BannerCarousel = ({ cityDisplayName }: Props) => {
	const slider = useRef(null);

	const { banners } = useSelector(state => ({
		banners: getBanners({ state, platform: BANNERS_PLATFORM.MOBILE }),
	}));
	const [currentPaginatorIndex, setCurrentPaginatorIndex] = useState(0);
	const [currentIndex, setCurrentIndex] = useState(0);

	const currentSlideDuration = currentIndex === 0 ? 15000 : 5000;
	const sliderSettings = {
		infinite: true,
		slidesToShow: 1,
		centerMode: true,
		variableWidth: true,
		centerPadding: '0px',
		arrows: false,
		autoplay: true,
		autoplaySpeed: currentSlideDuration,
		beforeChange: (_: any, index: number) =>
			setCurrentPaginatorIndex(index),
		afterChange: (index: number) => setCurrentIndex(index),
	};

	if (banners.length === 1) {
		return (
			<SliderWrapper isSingleBanner>
				<Banner
					banner={banners?.[0]}
					cityDisplayName={cityDisplayName}
					bannerIndex={0}
				/>
			</SliderWrapper>
		);
	}

	return (
		<SliderWrapper noOfSlides={banners.length}>
			{/* @ts-expect-error TS(2322): Type '{ children: any; infinite: boolean; slidesTo... Remove this comment to see the full error message */}
			<Slider ref={slider} {...sliderSettings}>
				{banners.map((banner: any, i: any) => (
					<Banner
						key={i}
						banner={banner}
						isActive={currentIndex === i}
						cityDisplayName={cityDisplayName}
						bannerIndex={i}
						swipeOnly
					/>
				))}
			</Slider>
			<Paginator
				tabSize={2.4}
				dotSize={0.6}
				bottom={3}
				totalCount={banners.length}
				activeIndex={currentPaginatorIndex}
				// @ts-expect-error
				onDotClick={index => slider.current?.slickGoTo(index)}
				activeSlideTimer={currentSlideDuration}
			/>
		</SliderWrapper>
	);
};

export default BannerCarousel;
