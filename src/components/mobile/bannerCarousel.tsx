import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Paginator } from 'Components/common/slickWrapper/paginator';
import Banner from 'Components/mobile/banner';

import { getBanners } from 'Utils/stateUtils';

import { BANNERS_PLATFORM } from 'Constants/constants';

const Swiper = dynamic(() =>
	import('@headout/espeon/components/common/CustomSwiper').then(
		module => module.Swiper,
	),
);

const slideWidth = 21.4375;

const SliderWrapper = styled.div<{
	noOfSlides?: number;
	isSingleBanner?: boolean;
}>`
	position: relative;
	margin-top: 0.25rem;
	height: 25rem;

	.banner-image {
		width: ${slideWidth}rem !important;
		height: 25rem;
		margin: ${({ isSingleBanner }) => (isSingleBanner ? 'auto' : '0')};
		background-size: cover;
		background-position: center;
		position: relative;
		overflow: hidden;
		isolation: isolate;

		img {
			object-fit: cover;
		}
	}

	.video-container {
		height: 100%;
		img,
		video {
			width: 100%;
			object-fit: cover;
		}
		img {
			height: 31.25rem;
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

const SwiperWrapper = styled.div`
	width: ${slideWidth}rem;
	margin: 0 auto;
	border-radius: 0.75rem;
	overflow: hidden;
`;

type Props = {
	cityDisplayName: string;
};

const BannerCarousel = ({ cityDisplayName }: Props) => {
	const { banners } = useSelector(state => ({
		banners: getBanners({ state, platform: BANNERS_PLATFORM.MOBILE }),
	}));
	const [currentPaginatorIndex, setCurrentPaginatorIndex] = useState(0);
	const [currentIndex, setCurrentIndex] = useState(0);

	const currentSlideDuration = currentIndex === 0 ? 15000 : 5000;

	if (banners.length === 1) {
		return (
			<SliderWrapper isSingleBanner>
				<SwiperWrapper>
					<Banner
						banner={banners?.[0]}
						cityDisplayName={cityDisplayName}
						bannerIndex={0}
					/>
				</SwiperWrapper>
			</SliderWrapper>
		);
	}

	return (
		<SliderWrapper noOfSlides={banners.length}>
			<SwiperWrapper>
				<Swiper
					autoPlay
					allowLoopOnMobile
					autoPlayTimeMs={currentSlideDuration}
					beforeChangeCallback={index =>
						setCurrentPaginatorIndex(index)
					}
					onSlideChanged={event => setCurrentIndex(event.index ?? 0)}
					isMobile
					slideThrottleTimer={0}
				>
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
				</Swiper>
			</SwiperWrapper>
			<Paginator
				tabSize={1.5}
				dotSize={0.375}
				bottom={3}
				totalCount={banners.length}
				activeIndex={currentPaginatorIndex}
				activeSlideTimer={currentSlideDuration}
				onChange={page => {
					if (page === banners?.length - 1) {
						return;
					}
					setCurrentPaginatorIndex(page - 1);
				}}
			/>
		</SliderWrapper>
	);
};

export default BannerCarousel;
