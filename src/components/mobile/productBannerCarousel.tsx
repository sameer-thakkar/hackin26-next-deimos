import React from 'react';
import dynamic from 'next/dynamic';
import styled from 'styled-components';

import { SwiperSlideChangedCbProps } from 'Components/common/customSwiper/interface';
import PageLoader from 'Components/common/pageLoader';

import { Swiper } from '../common/customSwiper';

import ProductBanner from './productBanner';

const YoutubeVideo = dynamic(
	() =>
		import(
			/* webpackChunkName: 'Youtube' */ 'Components/common/youtubeVideo'
		),
	{
		loading: () => <PageLoader className='video-loader' />,
	},
);

const BannerWrapper = styled.div`
	position: relative;
	height: 100%;
	width: 100%;
	padding: 0;

	font-size: 0;
	white-space: nowrap;
	overflow: hidden;
`;

type Props = {
	banners: any[];
	className?: string;
	onClick?: (...args: any[]) => any;
	pageType?: string;
	videoId?: string;
	onSwipe: (index: number) => void;
	videoUrl?: string;
	trackExperienceVideoViewed?: () => void;
};

const ProductBannerCarousel = ({
	banners,
	pageType,
	className,
	onSwipe,
	videoUrl,
	trackExperienceVideoViewed,
}: Props) => {
	const bannerRef = React.useRef(null);

	const onSlideChanged = ({ index }: SwiperSlideChangedCbProps) => {
		onSwipe(index);
	};

	const getBannerComponents = () => {
		return (
			<>
				<Swiper
					nextPrevControls='show'
					paginationDots
					onSlideChanged={onSlideChanged}
				>
					{banners.map((banner, i) => (
						<ProductBanner
							key={i}
							banner={banner}
							swipeOnly
							pageType={pageType}
							isMobile
							priority={i === 0}
						/>
					))}
				</Swiper>
			</>
		);
	};

	return videoUrl ? (
		<YoutubeVideo
			videoUrl={videoUrl}
			loop
			fullscreenOnPlay
			isMobile
			onStart={trackExperienceVideoViewed}
		>
			<BannerWrapper className={className} ref={bannerRef}>
				{getBannerComponents()}
			</BannerWrapper>
		</YoutubeVideo>
	) : (
		<BannerWrapper className={className} ref={bannerRef}>
			{getBannerComponents()}
		</BannerWrapper>
	);
};

export default ProductBannerCarousel;
