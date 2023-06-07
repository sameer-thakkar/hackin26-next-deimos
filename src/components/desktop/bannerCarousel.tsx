import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import { Swiper } from 'Components/common/customSwiper';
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
	const [currentIndex, setCurrentIndex] = React.useState(0);
	// @ts-expect-error
	const isMediaUpgradeCity = !!CITY_MEDIA[cityCode];
	const videoMedia = isMediaUpgradeCity
		? {
				...banners?.[0],
				// @ts-expect-error
				...CITY_MEDIA[cityCode]?.dweb,
		  }
		: null;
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
						isVideo={isMediaUpgradeCity && i === 0}
						videoMedia={videoMedia}
						pageType={currentPage}
						banner={banner}
						renderImage={i === 0}
						cityDisplayName={cityDisplayName}
						bannerIndex={i}
						trackClick={trackClick}
					/>
				))}
			</Swiper>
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
