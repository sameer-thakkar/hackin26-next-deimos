import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import styled from 'styled-components';

import { Swiper } from 'Components/common/customSwiper';
import { SwiperSlideChangedCbProps } from 'Components/common/customSwiper/interface';
import { SlidesWrapper } from 'Components/common/customSwiper/styles';
import Banner from 'Components/desktop/banner';

import { getBanners } from 'Utils/stateUtils';

import { BANNERS_PLATFORM } from 'Constants/constants';

import colors from 'Static/typography/colors';

const FeedPageBanner = styled.div<{
	noOfSlides?: number;
	dotsPosition?: number;
}>`
	position: relative;
	width: 120rem;
	height: 50rem;
	position: relative;
	margin: 0.8rem auto 0 auto;
	overflow: visible;

	img {
		height: 50rem !important;
	}

	> div {
		border-radius: 1.2rem;
		overflow: hidden;

		&:has(:focus-visible) {
			outline: 0.2rem solid ${colors.BRAND_COLORS.PURPS};
		}

		animation: skeleton-shine 1.8s linear infinite forwards;
		background: linear-gradient(
			90deg,
			#c6c3c3 25%,
			#f9f7f7 50%,
			#c6c3c3 75%
		);
		background-size: 200% 100%;

		@keyframes skeleton-shine {
			0% {
				background-position: 200% 0;
			}
			100% {
				background-position: -200% 0;
			}
		}
	}

	.next-button-wrapper,
	.prev-button-wrapper {
		top: 25rem;
	}

	${SlidesWrapper} {
		overflow-y: hidden;
	}
`;

type Props = {
	cityDisplayName: string;
};

const BannerCarousel = ({ cityDisplayName }: Props) => {
	const { banners } = useSelector(state => ({
		banners: getBanners({ state, platform: BANNERS_PLATFORM.DESKTOP }),
	}));
	const [currentIndex, setCurrentIndex] = useState(0);

	if (banners.length === 1) {
		return (
			<FeedPageBanner id='to-get-li-width' className='feed-page-banner'>
				<Banner
					isActive
					banner={banners?.[0]}
					renderImage
					cityDisplayName={cityDisplayName}
					bannerIndex={0}
				/>
			</FeedPageBanner>
		);
	}

	const onSlideChanged = ({ index }: SwiperSlideChangedCbProps) => {
		setCurrentIndex(index);
	};

	return (
		<FeedPageBanner
			id='to-get-li-width'
			className='feed-page-banner'
			noOfSlides={banners.length}
		>
			<Swiper
				autoPlay
				nextPrevControls='show'
				loop
				paginationDots
				onSlideChanged={onSlideChanged}
			>
				{banners.map((banner: any, i: number) => (
					<Banner
						key={i}
						isActive={currentIndex === i}
						banner={banner}
						renderImage={i === 0}
						cityDisplayName={cityDisplayName}
						bannerIndex={i}
					/>
				))}
			</Swiper>
		</FeedPageBanner>
	);
};

export default BannerCarousel;
