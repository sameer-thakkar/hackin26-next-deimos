import React, { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import styled from 'styled-components';

import { Swiper } from 'Components/common/customSwiper';
import { SwiperSlideChangedCbProps } from 'Components/common/customSwiper/interface';
import PageLoader from 'Components/common/pageLoader';
import OldProductBanner from 'Components/mobile/oldProductBanner';

import colors from 'Static/typography/colors';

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

	background: ${colors.BLACK};

	.plyr {
		height: calc(100% - 1.2rem);
	}
`;

type Props = {
	banners: any[];
	className?: string;
	onClick?: (...args: any[]) => any;
	pageType?: string;
	videoId?: string;
	onSwipe: (e: SwiperSlideChangedCbProps) => void;
	videoUrl?: string;
	trackExperienceVideoViewed?: () => void;
};

const OldProductBannerCarousel = ({
	banners,
	pageType,
	className,
	onSwipe,
	videoUrl,
	trackExperienceVideoViewed,
}: Props) => {
	const bannerRef = React.useRef(null);
	const [initialSwipe, setInitialSwipe] = useState(true);

	const getBannerComponents = useCallback(() => {
		let children = banners.map((banner, i) => (
			<OldProductBanner
				key={i}
				banner={banner}
				swipeOnly
				pageType={pageType}
				isMobile
				priority={i === 0}
			/>
		));
		if (videoUrl)
			children = [
				<YoutubeVideo
					key='carousel-yt-video'
					videoUrl={videoUrl}
					loop
					fullscreenOnPlay
					isMobile
					onStart={trackExperienceVideoViewed}
				/>,
				...children,
			];
		return children;
	}, [banners]);

	const onSlideChanged = (e: SwiperSlideChangedCbProps) => {
		/** NOTE: Temporary workaround.
		 *  Set initial swipe to prevent Swiper from calling the
		 * 	function when initializing with autoPlay disabled.
		 * 	This component will be deprecated.
		 */
		if (initialSwipe) return setInitialSwipe(false);
		onSwipe(e);
	};

	return (
		<BannerWrapper className={className} ref={bannerRef}>
			<Swiper
				nextPrevControls='show'
				paginationDots
				onSlideChanged={onSlideChanged}
				autoPlay={false}
			>
				{getBannerComponents()}
			</Swiper>
		</BannerWrapper>
	);
};

export default OldProductBannerCarousel;
