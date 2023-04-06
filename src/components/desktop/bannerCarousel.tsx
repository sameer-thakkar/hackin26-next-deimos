import React, { forwardRef, useEffect, useRef } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import ArrowButtonList from 'Components/common/arrowButtonList';
import { Paginator } from 'Components/common/slickWrapper/paginator';
import StaticBanner from 'Components/common/staticBanner';

import {
	getBanners as getBannersfromStateUtils,
	getCurrentPage,
} from 'Utils/stateUtils';

import {
	BANNER_HOMEPAGE,
	BANNER_IMAGE_URLS,
	BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP,
	CITY_MEDIA,
	PAGE_TYPE,
} from 'Constants/constants';

import Banner from './banner';

const SlickSlider = dynamic(
	() => import('Components/common/slickWrapper/slider'),
);

const Slider = forwardRef(function SliderComponent(props, ref) {
	return <SlickSlider {...props} sliderRef={ref} />;
});

const slideWidth = 120,
	marginX = 0;

const FeedPageBanner = styled.div<{
	noOfSlides?: number;
	dotsPosition?: number;
}>`
	position: relative;
	width: 100%;
	height: 50rem;
	position: relative;
	margin-top: 0.8rem;

	.slick-slider.center .slick-center .slider-image-wrapper {
		transform: scale(1);
	}
	.slick-slider .slider-image-wrapper {
		transform: scale(0.9) translateX(4.6rem);
	}
	.slick-slider.center .slick-center + .slick-slide .slider-image-wrapper {
		transform: scale(0.9) translateX(-4.6rem);
	}

	.slider-image-wrapper {
		margin: 0 ${marginX}rem;
		width: ${slideWidth}rem;
		position: relative;
		height: 50rem;
		overflow: hidden;
		border-radius: 1.2rem;
		transition: transform 0.3s ease;
		.video-container {
			img,
			video {
				width: 100%;
				border-radius: 1.2rem;
				object-fit: cover;
			}
			img {
				height: 50rem;
			}
		}

		.video-container::after {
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
				0deg,
				rgba(0, 0, 0, 0.2),
				rgba(0, 0, 0, 0.2)
			);
		}
	}

	.slick-list {
		overflow: hidden !important;
	}
	.next-button-wrapper {
		top: 25rem;
	}
	.prev-button-wrapper {
		top: 25rem;
	}
`;
const StyledArrowButtonContainer = styled.div`
	z-index: 20;
	max-width: 120rem;
	margin: 0 auto;
	position: relative;
`;
const BannerCarouselElements = ({
	banners,
	currentPage,
	cityDisplayName,
	trackClick,
	searchBarProps,
	cityCode,
}: any) => {
	const sliderRef = useRef(null);
	const [currentIndex, setCurrentIndex] = React.useState(0);
	const [currentPaginatorIndex, setCurrentPaginatorIndex] = React.useState(0);
	// @ts-expect-error
	const isMediaUpgradeCity = !!CITY_MEDIA[cityCode];
	const videoMedia = isMediaUpgradeCity
		? {
				...banners?.[0],
				// @ts-expect-error
				...CITY_MEDIA[cityCode]?.dweb,
		  }
		: null;
	const currentSlideDuration = currentIndex === 0 ? 15000 : 5000;
	const sliderSettings = {
		className: 'center',
		arrows: false,
		infinite: true,
		slidesToShow: 1,
		centerMode: true,
		variableWidth: true,
		swipe: false,
		centerPadding: '0px',
		autoplay: true,
		pauseOnHover: false,
		autoplaySpeed: currentSlideDuration,
		beforeChange: (_: any, newIndex: any) =>
			setCurrentPaginatorIndex(newIndex),
		afterChange: (index: any) => setCurrentIndex(index),
	};

	const singleBannerStyles = {
		margin: 'auto',
	};

	if (currentPage === PAGE_TYPE.HOME) {
		return (
			<StaticBanner
				pageType={currentPage}
				banner={BANNER_HOMEPAGE}
				renderImage
				searchBarProps={searchBarProps}
			/>
		);
	}

	if (banners.length === 1) {
		return (
			<FeedPageBanner id='to-get-li-width' className='feed-page-banner'>
				<Banner
					isActive={true}
					pageType={currentPage}
					banner={banners?.[0]}
					isVideo={isMediaUpgradeCity}
					videoMedia={videoMedia}
					renderImage={true}
					singleBannerStyles={singleBannerStyles}
					cityDisplayName={cityDisplayName}
					bannerIndex={0}
					trackClick={trackClick}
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
			<StyledArrowButtonContainer>
				<ArrowButtonList
					// @ts-expect-error
					onNext={sliderRef.current?.slickNext}
					// @ts-expect-error
					onPrev={sliderRef.current?.slickPrev}
				/>
			</StyledArrowButtonContainer>
			{/* @ts-expect-error */}
			<Slider ref={sliderRef} {...sliderSettings}>
				{banners.map((banner: any, i: any) => (
					<Banner
						key={i}
						isActive={currentIndex === i}
						isVideo={isMediaUpgradeCity && i === 0}
						videoMedia={videoMedia}
						pageType={currentPage}
						banner={banner}
						renderImage={true}
						cityDisplayName={cityDisplayName}
						bannerIndex={i}
						trackClick={trackClick}
					/>
				))}
			</Slider>
			<Paginator
				tabSize={3.6}
				dotSize={0.8}
				totalCount={banners.length}
				activeIndex={currentPaginatorIndex}
				// @ts-expect-error
				onDotClick={index => sliderRef?.current?.slickGoTo(index)}
				bottom={1.6}
				activeSlideTimer={currentSlideDuration}
			/>
		</FeedPageBanner>
	);
};

const placeHolderBanners = (currentPage: any) =>
	(currentPage === PAGE_TYPE.CITY
		? BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP
		: BANNER_IMAGE_URLS
	).map(url => ({
		imageUrl: url,
		redirectUrl: '',
		imageHtml: '',
	}));

const getBanners = (state: any, params: any, currentPage: any) =>
	getBannersfromStateUtils(state, params, placeHolderBanners(currentPage));

const mapStateToProps = (state: any, ownProps: any) => {
	const currentPage = getCurrentPage(state);
	return {
		banners: getBanners(state, ownProps.bannerParams, currentPage),
		currentPage,
	};
};

const BannerCarousel = connect(mapStateToProps)(BannerCarouselElements);

(BannerCarousel as any).propTypes = {
	bannerParams: PropTypes.string,
};

export default BannerCarousel;
