import React, { useRef, useEffect, forwardRef } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import styled from 'styled-components';
import dynamic from 'next/dynamic';
import Banner from './banner';
import StaticBanner from 'Components/common/staticBanner';
import Conditional from 'Components/common/conditional';
import {
	getBanners as getBannersfromStateUtils,
	getCurrentPage,
} from 'Utils/stateUtils';
import {
	PAGE_TYPE,
	BANNER_HOMEPAGE,
	BANNER_IMAGE_URLS,
	BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP,
} from 'Constants/constants';
import { debounce } from 'Utils/gen';

const SlickSlider = dynamic(() => import('Components/common/slickSlider'));
const Slider = forwardRef(function Slider(props, ref) {
	return <SlickSlider {...props} sliderRef={ref} />;
});

const slideWidth = 120,
	marginX = 1.2;

const FeedPageBanner = styled.div`
	width: 100%;
	height: 50rem;
	position: relative;
	margin-top: 0.8rem;

	.slick-track {
		display: inline-flex;
		transform: translate3d(
			calc(
				-${slideWidth + 2 * marginX}rem * ${({ noOfSlides }) =>
						noOfSlides} + ((100vw - ${slideWidth + 2 * marginX}rem) /
							2)
			),
			0,
			0
		);
	}

	.slider-image-wrapper {
		margin: 0 ${marginX}rem;
		width: ${slideWidth}rem;
		position: relative;
		height: 50rem;

		img {
			border-radius: 1.2rem;
			object-fit: cover;
		}
	}

	.slick-list {
		overflow: hidden !important;
	}

	#pager {
		padding: 0;
		position: absolute;
		z-index: 12;
		bottom: 1.6rem;
		right: ${({ dotsPosition }) => `calc(${dotsPosition}px + 2.8rem)`};

		li {
			padding: 0;
			margin-left: 0.8rem;
			width: 1rem;
			height: 1rem;
			list-style: none;
			float: left;
			cursor: pointer;
			background: rgba(255, 255, 255, 0.6);
			border-radius: 30px;

			&:hover {
				opacity: 0.9;
			}
		}

		.active {
			background: rgba(255, 255, 255, 1);
		}
	}
`;

const BannerCarouselElements = ({
	banners,
	currentPage,
	cityDisplayName,
	trackClick,
	searchBarProps,
}) => {
	const slider = useRef(null);
	const [currentIndex, setCurrentIndex] = React.useState(0);
	const [dotsPosition, setDotsPosition] = React.useState(null);

	const sliderSettings = {
		infinite: true,
		slidesToShow: 1,
		centerMode: true,
		variableWidth: true,
		centerPadding: '0px',
		arrows: false,
		autoplay: true,
		pauseOnHover: false,
		autoplaySpeed: 5000,
		afterChange: index => setCurrentIndex(index),
	};

	// to calculate dots position according to the size of the viewport
	const setPagerPosition = debounce(() => {
		const slickListWidth =
				document.querySelector('.slick-list')?.offsetWidth,
			centerSlideWidth =
				document.querySelector('.slick-center')?.offsetWidth;
		const position = (slickListWidth - centerSlideWidth) / 2;
		setDotsPosition(position);
	}, 200);

	useEffect(() => {
		const slickList = document.querySelector('.slick-list');
		if (slickList) {
			setPagerPosition();
			window.addEventListener('resize', setPagerPosition);
		}

		return () => {
			window.removeEventListener('resize', setPagerPosition);
		};
	}, [setPagerPosition]);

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
			dotsPosition={dotsPosition}
			noOfSlides={banners.length}
		>
			<Slider ref={slider} {...sliderSettings}>
				{banners.map((banner, i) => (
					<Banner
						key={i}
						isActive={currentIndex === i}
						pageType={currentPage}
						banner={banner}
						renderImage={true}
						cityDisplayName={cityDisplayName}
						bannerIndex={i}
						trackClick={trackClick}
					/>
				))}
			</Slider>
			<Conditional if={dotsPosition}>
				<ul id='pager'>
					{banners.map((_, index) => (
						<li
							className={`${
								index === currentIndex ? 'active' : ''
							}`}
							key={index}
							onClick={() => slider.current.slickGoTo(index)}
						/>
					))}
				</ul>
			</Conditional>
		</FeedPageBanner>
	);
};

const placeHolderBanners = currentPage =>
	(currentPage === PAGE_TYPE.CITY
		? BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP
		: BANNER_IMAGE_URLS
	).map(url => ({
		imageUrl: url,
		redirectUrl: '',
		imageHtml: '',
	}));

const getBanners = (state, params, currentPage) =>
	getBannersfromStateUtils(state, params, placeHolderBanners(currentPage));

const mapStateToProps = (state, ownProps) => {
	const currentPage = getCurrentPage(state);
	return {
		banners: getBanners(state, ownProps.bannerParams, currentPage),
		currentPage,
	};
};

const BannerCarousel = connect(mapStateToProps)(BannerCarouselElements);

BannerCarousel.propTypes = {
	bannerParams: PropTypes.string,
};

export default BannerCarousel;
