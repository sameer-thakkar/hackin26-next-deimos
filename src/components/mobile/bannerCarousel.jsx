import React, { forwardRef, useRef } from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import dynamic from 'next/dynamic';
import BannerComp from 'Components/mobile/banner';
import withAmp from 'HOC/withAmp';
import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import StaticBanner from 'Components/common/staticBanner';
import { PAGE_TYPE, BANNER_HOMEPAGE_MOBILE } from 'Constants/constants';

const SlickSlider = dynamic(() => import('Components/common/slickSlider'));
const Slider = forwardRef(function Slider(props, ref) {
	return <SlickSlider {...props} sliderRef={ref} />;
});

const slideWidth = 34.3,
	paddingX = 0.4;

const SliderWrapper = styled.div`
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
		width: ${slideWidth}rem;
		height: 40rem;
		margin: ${({ isSingleBanner }) => (isSingleBanner ? 'auto' : '0')};
		background-size: cover;
		background-position: center;
		position: relative;
		height: 40rem;
		width: ${slideWidth}rem;

		img {
			border-radius: 1.2rem;
			object-fit: cover;
		}
	}

	.slick-list {
		overflow: hidden !important;
	}

	.paginator-wrapper {
		list-style: none;
		text-align: center;
		display: inline-block;
		position: absolute;
		bottom: 3.2rem;
		margin: 0;
		padding: 0;
		left: 0;
		right: 0;

		.paginator {
			background: transparent;
			width: 8px;
			height: 8px;
			background: rgba(255, 255, 255, 0.5);
			border-radius: 50%;
			display: inline-block;
			margin: 0 3px;
			transition: 0.2s ease-in-out;
			cursor: pointer;
			opacity: 0.5;

			&.active {
				background: white;
				opacity: 1;
			}
		}
	}
`;

const BannerCarouselSection = ({
	onClick,
	banners,
	pageType,
	isMobile,
	className,
	amp,
	cityDisplayName,
}) => {
	const slider = useRef(null);
	const [currentIndex, setCurrentIndex] = React.useState(0);

	const getBannerComponents = () => {
		return banners.map((banner, i) => (
			<BannerComp
				key={i}
				banner={banner}
				swipeOnly={true}
				renderImage={true}
				pageType={pageType}
				isMobile={isMobile}
				cityDisplayName={cityDisplayName}
				bannerIndex={i}
			/>
		));
	};

	const createPagination = () => {
		const size = banners.length;
		if (size <= 1) {
			return '';
		}
		const paginator = [];
		[...Array(size)].map((x, i) => {
			paginator.push(
				<li
					className={
						i === currentIndex ? 'paginator active' : 'paginator'
					}
					key={i}
					data-num={i}
					onClick={() => slider.current.slickGoTo(i)}
				/>,
			);
			return true;
		});
		return <ul className='paginator-wrapper'>{paginator}</ul>;
	};

	const getBannersAmp = () => {
		return banners.map((banner, i) => (
			<Image
				key={i}
				src={banner?.imageUrl}
				width={400}
				height={250}
				role='presentation'
				alt={banner?.alt}
				layout='fill'
			/>
		));
	};

	const sliderSettings = {
		infinite: true,
		slidesToShow: 1,
		centerMode: true,
		variableWidth: true,
		centerPadding: '0px',
		arrows: false,
		autoplay: true,
		autoplaySpeed: 5000,
		afterChange: index => setCurrentIndex(index),
	};

	if (pageType === PAGE_TYPE.HOME) {
		return (
			<StaticBanner
				pageType={pageType}
				banner={BANNER_HOMEPAGE_MOBILE}
				renderImage={true}
			/>
		);
	}

	if (banners.length === 1) {
		return (
			<SliderWrapper isSingleBanner={true}>
				<BannerComp
					banner={banners?.[0]}
					renderImage={true}
					pageType={pageType}
					isMobile={isMobile}
					cityDisplayName={cityDisplayName}
					bannerIndex={0}
				/>
			</SliderWrapper>
		);
	}

	return (
		<SliderWrapper noOfSlides={banners.length}>
			<Conditional if={amp}>
				<amp-carousel
					width='400'
					height='250'
					layout='responsive'
					type='slides'
					autoplay=''
					delay='1500'
				>
					{getBannersAmp()}
				</amp-carousel>
			</Conditional>
			<Conditional if={!amp}>
				<Slider
					className={className}
					onClick={onClick}
					ref={slider}
					{...sliderSettings}
				>
					{getBannerComponents()}
				</Slider>
			</Conditional>
			<Conditional if={!amp}>{createPagination()}</Conditional>
		</SliderWrapper>
	);
};

BannerCarouselSection.propTypes = {
	banners: PropTypes.array,
	className: PropTypes.string,
	onClick: PropTypes.func,
	pageType: PropTypes.string,
	amp: PropTypes.bool,
};

const BannerCarousel = withAmp(BannerCarouselSection);

export default BannerCarousel;
