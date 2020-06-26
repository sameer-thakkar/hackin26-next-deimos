import React from 'react';
import styled from 'styled-components';
import NukaCarousel from 'nuka-carousel';
import Image from './image';
import { CHEVRON_BUTTON, CLOSE } from 'Assets/commonSvgs';
import AttractionContent from './attractionCards/attractionContent';
import OverflowScroll from './overflowScroll';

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

export const TourTitle = styled.div`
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

const DayToursCarousel = ({ tours, isMobile }) => {
	const [selectedTour, setSelectedTour] = React.useState<{
		data: any;
		index: null | number;
	}>({
		data: null,
		index: null,
	});

	const tourCards = tours.map((tour, index) => {
		const imageUrl = tour.fields.Gallery ? tour.fields.Gallery[0]?.url : '';
		return (
			<>
				<CarouselItem
					key={index}
					onClick={() => {
						setSelectedTour({ data: tour, index });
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
						url={imageUrl}
						alt={tour.fields['Attractions']}
						width={180}
						height={225}
					/>
					<TourTitle>{tour.fields['Attractions']}</TourTitle>
				</CarouselItem>
				<IndicatorTriangle show={selectedTour.index === index} />
			</>
		);
	});

	const whyVisit = selectedTour.data?.fields['Why Visit'];
	const newRules = selectedTour.data?.fields['New Rules Issued'];
	const tgid = selectedTour.data?.fields['TGID'];
	const reopeningDate = selectedTour.data?.fields['Reopening Date'];
	const safetyMeasures = selectedTour.data?.fields['Safety Measures'];
	return (
		<CarouselWrapper>
			{isMobile ? (
				<OverflowScroll>{tourCards}</OverflowScroll>
			) : (
				<NukaCarousel
					renderCenterRightControls={({
						nextSlide,
						currentSlide,
					}) => {
						if (tours.length - currentSlide === 6) return null;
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
					{tourCards}
				</NukaCarousel>
			)}

			{selectedTour.index !== null && (
				<ContentWrapper>
					<span
						css={`
							float: right;
							cursor: pointer;
						`}
						onClick={() => {
							setSelectedTour({ data: null, index: null });
						}}
					>
						{CLOSE}
					</span>
					<AttractionContent
						reopeningDate={reopeningDate}
						safetyMeasures={safetyMeasures}
						newRules={newRules}
						whyVisit={whyVisit}
						tgid={tgid}
						ctaText='Book a Day Trip'
					/>
				</ContentWrapper>
			)}
		</CarouselWrapper>
	);
};

export default DayToursCarousel;
