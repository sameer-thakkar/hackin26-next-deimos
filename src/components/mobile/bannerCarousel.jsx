import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import BannerComp from 'Components/mobile/banner';
import withAmp from 'HOC/withAmp';
import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';

const BannerWrapper = styled.div`
	width: 100%;
	position: relative;

	.banner-image {
		width: 100%;
		height: calc(100vw * 7 / 10);
		background-size: cover;
		background-position: center;
		opacity: 0;
		position: absolute;
		top: 0;
		transition: transform 1s linear;

		img {
			position: absolute;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			object-fit: cover;
		}

		.banner-content {
			position: absolute;
			top: 0;
			left: 0;
			right: 0;
			bottom: 0;
			color: white;

			.banner-head-1,
			.banner-head-2 {
				color: white;
				margin: 0;
				padding: 4em 0.8em 0;
				font-weight: 600;
				white-space: normal;
			}

			.banner-head-2 {
				padding: 3.6em 0.8em 0;
			}

			.banner-text-1,
			.banner-text-2 {
				font-size: 1.6em;
				padding: 0.5em 1.6em;
				margin: 0;
				white-space: normal;
			}

			.banner-text-2 {
				font-size: 1.4em;
			}
		}

		&.visible {
			opacity: 1;
		}
	}

	.product-banner {
		height: 100vw / @product-banner-image-ratio;
	}

	.banner-gallery {
		position: absolute;
		bottom: 0;
		left: 50px;
		padding-top: 40px;
		cursor: pointer;

		.banner-gallery-image-wrapper {
			position: absolute;
			border: 1px solid white;
			border-radius: 2px;

			.banner-gallery-image {
				width: 80px;
				padding-top: 50%;
				background-size: cover;
				background-position: center;
			}
		}

		.banner-gallery-text {
			color: white;
			font-weight: 500;
		}
	}

	.paginator-wrapper {
		list-style: none;
		text-align: center;
		display: inline-block;
		position: absolute;
		bottom: 10px;
		margin: 0;
		padding: 0;
		left: 0;
		right: 0;

		.paginator {
			background: transparent;
			width: 6px;
			height: 6px;
			border: 2px solid rgba(255, 255, 255, 0.8);
			border-radius: 50%;
			display: inline-block;
			margin: 0 3px;
			transition: 1s linear;
			cursor: pointer;
			opacity: 0.5;

			&.active {
				background: white;
				opacity: 1;
			}
		}
	}

	&.banner-swipe {
		padding: 0;
		white-space: nowrap;
		overflow: hidden;

		.banner-image {
			position: relative;
			display: inline-block;
			transition: transform 500ms;
		}

		.paginator-wrapper {
			.paginator {
				transition: transform 500ms;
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
}) => {
	const [curIndex, setIndex] = React.useState(0);
	const bannerRef = React.useRef(null);
	const xPosRef = React.useRef(null);
	const yPosRef = React.useRef(null);

	const swiper = React.useCallback(() => {
		const bannerNode = bannerRef.current;
		let xPos = xPosRef.current;
		let yPos = yPosRef.current;
		bannerNode?.addEventListener('touchstart', event => {
			xPos = event.touches[0].clientX;
			yPos = event.touches[0].clientY;
		});
		bannerNode?.addEventListener('touchmove', event => {
			let xCount = curIndex;
			if (!xPos || !yPos) {
				return;
			}

			const images = bannerNode?.querySelectorAll('.banner-image');
			const x = event.touches[0].clientX;
			const y = event.touches[0].clientY;
			const xDiff = xPos - x;
			const yDiff = yPos - y;

			if (
				xDiff > 0 &&
				xCount < images.length - 1 &&
				Math.abs(xDiff) > Math.abs(yDiff)
			) {
				xCount++;
			} else if (
				xDiff < 0 &&
				xCount > 0 &&
				Math.abs(xDiff) > Math.abs(yDiff)
			) {
				xCount--;
			} else {
				return;
			}

			setIndex(xCount);

			xPos = null;
		});
		xPosRef.current = xPos;
		yPosRef.current = yPos;
	}, [curIndex]);

	React.useEffect(() => {
		if (banners.size > 1) {
			swiper();
		}
	}, [banners.size, swiper]);

	const getBannerComponents = () => {
		const style = { transform: `translateX(${-1 * curIndex * 100}%)` };
		return banners.map((banner, i) => (
			<BannerComp
				key={i}
				banner={banner}
				swipeOnly={true}
				renderImage={
					curIndex === i || curIndex - i === 1 || i - curIndex === 1
				}
				style={style}
				pageType={pageType}
				isMobile={isMobile}
			/>
		));
	};

	const createPagination = () => {
		const size = banners.size;
		if (size <= 1) {
			return '';
		}
		const paginator = [];
		[...Array(size)].map((x, i) => {
			paginator.push(
				<li
					className={
						i === curIndex ? 'paginator active' : 'paginator'
					}
					key={i}
					data-num={i}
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
				url={banner.get('imageUrl')}
				width={400}
				height={250}
				role='presentation'
				layout='fill'
			/>
		));
	};

	return (
		<BannerWrapper
			className={`banner-wrapper banner-swipe ${className}`}
			onClick={onClick}
			ref={bannerRef}
		>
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
				{getBannerComponents()}
				{createPagination()}
			</Conditional>
		</BannerWrapper>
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
