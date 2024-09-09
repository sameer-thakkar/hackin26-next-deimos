import React from 'react';
import nukaCarousel from 'nuka-carousel';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Image from 'Components/common/image';

import { CHEVRON_BUTTON } from 'Assets/commonSvgs';

import OverflowScroll from './overflowScroll';

const CarouselItem = styled.div`
	position: relative;
	display: grid;
	img {
		object-fit: cover;
		width: 282px;
		height: 180px;
		border-radius: 4px 4px 0 0;
	}
`;

const CarouselWrapper = styled.div`
	z-index: 10;
	.slider-slide {
		min-height: 100%;
		border: 1px solid #ebebeb;
		border-radius: 4px;
	}
	* {
		outline: 0;
	}
`;

export const Title = styled.div`
	font-family: Graphik;
	font-weight: 500;
	font-size: 16px;
	line-height: 24px;
	color: #545454;
	padding: 16px;
	padding-bottom: 0;
`;

export const Description = styled.div`
	font-family: Avenir;
	font-weight: 500;
	font-size: 16px;
	line-height: 26px;
	color: #545454;
	padding: 16px;
	padding-top: 8px;
`;

const MoreReadsCarousel = ({ cards, isMobile }: any) => {
	const NukaCarousel: any = nukaCarousel;
	const tourCards = cards.map((card: any, index: any) => {
		return (
			<>
				<CarouselItem
					key={index}
					href={card.link}
					target={'_blank'}
					as='a'
				>
					<Image
						src={card.imageUrl}
						alt={'alt'}
						width={180}
						height={225}
					/>
					<Title>{card.heading}</Title>
					<Description>{card.description}</Description>
				</CarouselItem>
			</>
		);
	});

	return (
		<CarouselWrapper>
			{isMobile ? (
				<OverflowScroll>{tourCards}</OverflowScroll>
			) : (
				<NukaCarousel
					renderCenterRightControls={({
						// @ts-expect-error TS(7031): Binding element 'nextSlide' implicitly has an 'any... Remove this comment to see the full error message
						nextSlide,
						// @ts-expect-error TS(7031): Binding element 'currentSlide' implicitly has an '... Remove this comment to see the full error message
						currentSlide,
					}) => {
						if (
							cards.length - currentSlide === 4 ||
							cards.length < 4
						)
							return null;
						return (
							<div
								onClick={nextSlide}
								css={`
									position: absolute;
									transform: translateY(-50%);
									top: 50%;
									right: -25px;
									cursor: pointer;
								`}
							>
								{CHEVRON_BUTTON}
							</div>
						);
					}}
					renderCenterLeftControls={({
						// @ts-expect-error TS(7031): Binding element 'previousSlide' implicitly has an ... Remove this comment to see the full error message
						previousSlide,
						// @ts-expect-error TS(7031): Binding element 'currentSlide' implicitly has an '... Remove this comment to see the full error message
						currentSlide,
					}) => {
						if (currentSlide === 0) return null;
						return (
							<div
								onClick={previousSlide}
								css={`
									transform: rotate(-180deg) translateY(-50%);
									position: absolute;
									top: 50%;
									left: -25px;
									cursor: pointer;
								`}
							>
								{CHEVRON_BUTTON}
							</div>
						);
					}}
					renderBottomCenterControls={() => null}
					slidesToShow={4}
					cellSpacing={24}
				>
					{tourCards}
				</NukaCarousel>
			)}
		</CarouselWrapper>
	);
};

export default MoreReadsCarousel;
