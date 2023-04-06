import React from 'react';
import dynamic from 'next/dynamic';
import styled from 'styled-components';

import PageLoader from 'Components/common/pageLoader';
import RenderOneOf from 'Components/common/renderOneOf';

import { SLIDERS_Y_AXIS_SCROLL_MIN_THRESHOLD } from 'Constants/constants';

import colors from 'Static/typography/colors';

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

const PaginatorWrapper = styled.ul`
	bottom: ${props => ((props as any).isOverlay ? '1.2rem' : '3rem')};
	left: 0;
	right: 0;
	display: flex;
	justify-content: center;
	position: absolute;
	margin: 0;
	padding: 0;

	list-style: none;
`;

const Paginator = styled.li`
	transition: transform 0.5s;
	opacity: 0.5;
	width: 0.75rem;
	height: 0.75rem;
	margin-right: 0.75rem;
	border-radius: 50%;

	background-color: ${colors.WHITE};

	${props => (props as any).isActive && `opacity: 1;`}
`;

type Props = {
	banners: any[];
	className?: string;
	onClick?: (...args: any[]) => any;
	pageType?: string;
	isOverlay?: boolean;
	videoId?: string;
	onSwipe: any;
};

const ProductBannerCarousel = ({
	banners,
	pageType,
	className,
	isOverlay,
	onSwipe,
	videoUrl,
	trackExperienceVideoViewed,
}: any) => {
	const [curIndex, setIndex] = React.useState(0);
	const bannerRef = React.useRef(null);
	const xPosRef = React.useRef(null);
	const yPosRef = React.useRef(null);

	const swiper = React.useCallback(() => {
		const bannerNode = bannerRef.current;
		let xPos = xPosRef.current;
		let yPos = yPosRef.current;

		const touchStartCallback = (event: any) => {
			xPos = event.touches[0].clientX;
			yPos = event.touches[0].clientY;
		};

		const touchMoveCallback = (event: any) => {
			let xCount = curIndex;
			if (!xPos || !yPos) {
				return;
			}

			const images = (bannerNode as any)?.querySelectorAll(
				'.banner-image',
			);
			const x = event.touches[0].clientX;
			const y = event.touches[0].clientY;
			const xDiff = xPos - x;
			const yDiff = yPos - y;

			if (yDiff < SLIDERS_Y_AXIS_SCROLL_MIN_THRESHOLD) {
				event.preventDefault();
			}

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
			if (onSwipe) onSwipe(xCount + 1);
			xPos = null;
		};

		(bannerNode as any)?.addEventListener('touchstart', touchStartCallback);
		(bannerNode as any)?.addEventListener('touchmove', touchMoveCallback);
		xPosRef.current = xPos;
		yPosRef.current = yPos;

		return () => {
			(bannerNode as any)?.removeEventListener(
				'touchstart',
				touchStartCallback,
			);
			(bannerNode as any)?.removeEventListener(
				'touchmove',
				touchMoveCallback,
			);
		};
	}, [curIndex]);

	React.useEffect(() => {
		if (banners.length > 1) {
			return swiper();
		}
	}, [banners.length, swiper]);

	const getBannerComponents = () => {
		const style = { transform: `translateX(${-1 * curIndex * 100}%)` };
		return banners.map((banner: any, i: any) => (
			<ProductBanner
				key={i}
				banner={banner}
				swipeOnly
				style={style}
				pageType={pageType}
				isMobile
				priority={i === 0}
			/>
		));
	};

	const createPagination = () => {
		const size = banners.length;
		if (size <= 1) {
			return '';
		}
		// @ts-expect-error TS(7034): Variable 'paginator' implicitly has type 'any[]' i... Remove this comment to see the full error message
		const paginator = [];
		// @ts-expect-error TS(6133): 'x' is declared but its value is never read.
		[...Array(size)].map((x, i) => {
			paginator.push(
				// @ts-expect-error TS(2769): No overload matches this call.
				<Paginator isActive={i === curIndex} key={i} data-num={i} />,
			);
			return true;
		});
		return (
			// @ts-expect-error TS(2769): No overload matches this call.
			<PaginatorWrapper isOverlay={isOverlay}>
				{/* @ts-expect-error TS(7005): Variable 'paginator' implicitly has an 'any[]' typ... Remove this comment to see the full error message */}
				{paginator}
			</PaginatorWrapper>
		);
	};

	return (
		<RenderOneOf positionalConditions={[!videoUrl, videoUrl]}>
			<BannerWrapper className={className} ref={bannerRef}>
				{getBannerComponents()}
				{createPagination()}
			</BannerWrapper>
			<YoutubeVideo
				videoUrl={videoUrl}
				loop={true}
				fullscreenOnPlay={true}
				isMobile
				onStart={trackExperienceVideoViewed}
			>
				<BannerWrapper className={className} ref={bannerRef}>
					{getBannerComponents()}
					{createPagination()}
				</BannerWrapper>
			</YoutubeVideo>
		</RenderOneOf>
	);
};

export default ProductBannerCarousel;
