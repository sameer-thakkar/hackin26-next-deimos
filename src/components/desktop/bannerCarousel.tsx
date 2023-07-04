import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import styled from 'styled-components';

import { Swiper } from 'Components/common/customSwiper';
import Banner from 'Components/desktop/banner';

import { getBanners } from 'Utils/stateUtils';

import { BANNERS_PLATFORM } from 'Constants/constants';

const FeedPageBanner = styled.div<{
	noOfSlides?: number;
	dotsPosition?: number;
}>`
	position: relative;
	width: 120rem;
	height: 50rem;
	position: relative;
	margin: 0.8rem auto 0 auto;
	border-radius: 1.2rem;
	overflow: hidden;

	.next-button-wrapper,
	.prev-button-wrapper {
		top: 25rem;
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

	return (
		<FeedPageBanner
			id='to-get-li-width'
			className='feed-page-banner'
			noOfSlides={banners.length}
		>
			<Swiper
				autoPlay
				nextPrevControls
				loop
				onSlideChanged={index => setCurrentIndex(index)}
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
