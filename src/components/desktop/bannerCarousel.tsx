import React, { useState } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import {
	Swiper,
	type TSwiperSlideChangedCbProps,
} from '@headout/espeon/components/common/CustomSwiper';

import { Paginator } from 'Components/common/slickWrapper/paginator';
import Banner from 'Components/desktop/banner';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getBanners } from 'Utils/stateUtils';

import { BANNERS_PLATFORM } from 'Constants/constants';

const FeedPageBanner = styled.div<{
	noOfSlides?: number;
	dotsPosition?: number;
}>`
	position: relative;
	width: 75rem;
	height: 31.25rem;
	position: relative;
	margin: 0.5rem auto 0 auto;
	border-radius: 0.75rem;
	overflow: hidden;

	img,
	video {
		height: 31.25rem !important;
	}

	.next-button-wrapper,
	.prev-button-wrapper {
		top: 15.625rem;
	}
`;

type Props = {
	cityDisplayName: string;
	cityCode?: string;
};

const BannerCarousel = ({ cityDisplayName, cityCode }: Props) => {
	// Return the array directly (not wrapped in an object) so the default
	// shallowEqual in useAppSelector compares it element-wise and stays stable
	// across renders when the underlying banners are unchanged.
	const banners = useAppSelector(state =>
		getBanners({
			state,
			platform: BANNERS_PLATFORM.DESKTOP,
			cityCode,
		}),
	);

	const [currentIndex, setCurrentIndex] = useState(0);
	const [currentPaginatorIndex, setCurrentPaginatorIndex] = useState(0);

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

	const onSlideChanged = ({ index }: TSwiperSlideChangedCbProps) => {
		if (index === undefined) return;
		if (index !== currentIndex) {
			setCurrentIndex(index);
		}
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
				beforeChangeCallback={index => setCurrentPaginatorIndex(index)}
				withIndicatorBackground={false}
				onSlideChanged={onSlideChanged}
				hasRoundedCorners
				nextPrevControlPosX='25px'
				slideThrottleTimer={0}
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
			<Paginator
				tabSize={1.5}
				dotSize={0.375}
				bottom={2}
				totalCount={banners.length}
				activeIndex={currentPaginatorIndex}
				onChange={page => {
					setCurrentIndex(page - 1);
				}}
			/>
		</FeedPageBanner>
	);
};

export default BannerCarousel;
