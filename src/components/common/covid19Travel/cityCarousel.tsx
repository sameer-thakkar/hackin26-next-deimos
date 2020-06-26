import React from 'react';
import styled from 'styled-components';
import NukaCarousel from 'nuka-carousel';
import OverflowScroll from './overflowScroll';
import { CHEVRON_BUTTON, CLOSE } from 'Assets/commonSvgs';
import Image from './image';

const CarouselItem = styled.div`
	position: relative;
	img {
		object-fit: cover;
		width: 180px;
		height: 225px;
		border-radius: 4px;
	}
`;

const CarouselWrapper = styled.div`
	* {
		outline: 0;
	}
`;

const IndicatorTriangle = styled.div<{ show: boolean }>`
	display: ${({ show }) => (show ? 'grid' : 'none')};
	::after,
	::before {
		border-width: 0;
		transition: all 0.5s ease;
	}
	::after,
	::before {
		border-color: transparent transparent #c4c4c4 transparent;
		border-style: solid;
		border-width: 13px;
		content: '';
		grid-row: 1;
		grid-column: 1;
		align-self: end;
		justify-self: center;
	}
	::after {
		border-color: transparent transparent #fff transparent;
		border-width: 13px;
		transform: translateY(2px);
	}
`;

const ContentWrapper = styled.div`
	margin: -1px 0 42px 0;
	padding-top 32px;
	border-top: 1px solid #c4c4c4;
`;

const Content = styled.div`
	margin-bottom: 32px;
`;

const ContentHeading = styled.div`
	font-family: Graphik;
	font-weight: 600;
	font-size: 16px;
	line-height: 24px;
	margin-bottom: 16px;
`;

export const CityTitle = styled.div`
	font-family: Graphik;
	font-weight: 500;
	font-size: 24px;
	line-height: 32px;
	color: white;
	position: absolute;
	bottom: 16px;
	left: 24px;
	@media (max-width: 768px) {
		text-align: right;
		font-size: 16px;
		bottom: 10px;
		right: 10px;
		left: 10px;
	}
`;

const CityCarousel = ({ cities, isMobile }) => {
	const [selectedCity, setSelectedCity] = React.useState<{
		data: any;
		index: null | number;
	}>({
		data: null,
		index: null,
	});

	const cityCards = cities.map((city, index) => {
		return (
			<>
				<CarouselItem
					key={index}
					onClick={() => {
						setSelectedCity({ data: city, index });
					}}
				>
					<div
						css={`
							width: 100%;
							height: 100%;
							position: absolute;
							background: linear-gradient(
								180deg,
								rgba(0, 0, 0, 0) 0%,
								rgba(0, 0, 0, 0) 0.01%,
								rgba(0, 0, 0, 0.0103177) 59.96%,
								#000000 100%
							);
							border-radius: 4px;
						`}
					/>
					<Image
						url={city.fields.Image[0].url || ''}
						alt={city.fields['Name']}
						width={180}
						height={225}
					/>
					<CityTitle>{city.fields['Name']}</CityTitle>
				</CarouselItem>
				<IndicatorTriangle show={selectedCity.index === index} />
			</>
		);
	});

	const cityName = selectedCity.data?.fields['Name'];
	const whyVisit = selectedCity.data?.fields['About the city/Why visit'];
	const postCovidTravel =
		selectedCity.data?.fields['Is it safe to visit <city> post Covid 19?'];

	return (
		<CarouselWrapper>
			{isMobile ? (
				<OverflowScroll>{cityCards}</OverflowScroll>
			) : (
				<NukaCarousel
					renderCenterRightControls={({
						nextSlide,
						currentSlide,
					}) => {
						if (cities.length - currentSlide === 6) return null;
						return (
							<div
								onClick={nextSlide}
								css={`
									position: absolute;
									transform: translateY(50%);
									top: -70px;
									right: -25px;
									cursor: pointer;
								`}
							>
								{CHEVRON_BUTTON}
							</div>
						);
					}}
					renderCenterLeftControls={({
						previousSlide,
						currentSlide,
					}) => {
						if (currentSlide === 0) return null;
						return (
							<div
								onClick={previousSlide}
								css={`
									transform: rotate(-180deg) translateY(50%);
									position: absolute;
									top: -20px;
									left: -25px;
									cursor: pointer;
								`}
							>
								{CHEVRON_BUTTON}
							</div>
						);
					}}
					renderBottomCenterControls={() => null}
					slidesToShow={6}
					cellSpacing={24}
				>
					{cityCards}
				</NukaCarousel>
			)}
			{selectedCity.index !== null && (
				<ContentWrapper>
					<span
						css={`
							float: right;
							cursor: pointer;
						`}
						onClick={() => {
							setSelectedCity({ data: null, index: null });
						}}
					>
						{CLOSE}
					</span>
					<Content>
						{whyVisit && (
							<>
								<ContentHeading>Why Visit</ContentHeading>
								<p>{whyVisit}</p>
							</>
						)}
						{postCovidTravel && (
							<>
								<ContentHeading>
									Is it safe to visit {cityName} post Covid
									19?
								</ContentHeading>
								<p>{postCovidTravel}</p>
							</>
						)}
					</Content>
				</ContentWrapper>
			)}
		</CarouselWrapper>
	);
};

export default CityCarousel;
