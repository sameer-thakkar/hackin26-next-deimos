import React from 'react';
import styled from 'styled-components';
import NukaCarousel from 'nuka-carousel';
import { DropDown as Select } from '@headout/aer';
import OverflowScroll from './overflowScroll';
import Image from './image';
import chevronDown from 'Static/svg/desktop/chevronDown.svg';
import LinkCTA from './linkCta';
import { CHEVRON_BUTTON } from 'Assets/commonSvgs';

const Wrapper = styled.div`
	* {
		outline: 0;
	}
`;

const Card = styled.div`
	img {
		width: 230px;
		height: 168px;
		object-fit: cover;
		border-radius: 4px;
	}
`;

const CardText = styled.div`
	margin-top: 12px;
	font-family: Graphik;
	font-style: normal;
	font-weight: 600;
	font-size: 16px;
	line-height: 24px;
`;

const filterTours = ({ tours, filter }) => {
	return tours.filter((item) => {
		if (
			filter.category.value === 'All' ||
			item.fields.Category.includes(filter.category.value)
		)
			return true;
	});
};

const SimpleCarousel = ({ tours = [], isMobile }) => {
	const [filter, setFilter] = React.useState({
		category: { label: 'Museums', value: 'Museums' },
	});

	const [currentTours, setCurrentTours] = React.useState(tours);

	React.useEffect(() => {
		setCurrentTours(filterTours({ tours, filter }));
	}, [setCurrentTours, filter, tours]);

	let categories = tours.map((item) => {
		return item.fields.Category;
	});

	// Removing duplicates and sorting categories
	categories = Array.from(new Set(categories.flat()))
		.filter((x) => x)
		.sort();

	const cards = currentTours.map((tour, index) => {
		let imageUrl = '';
		if (tour.fields.Gallery) {
			if (tour.fields.Gallery[1]?.url) {
				imageUrl = tour.fields.Gallery[1]?.url;
			} else {
				imageUrl = tour.fields.Gallery[0]?.url;
			}
		}
		return (
			<Card
				onClick={() => {
					window.open(tour.fields['Virtual Tour Link'], '_blank');
				}}
				key={index}
			>
				<Image
					url={imageUrl}
					alt='virtual tour'
					width={230}
					height={168}
				/>
				<CardText>{tour.fields.Attractions}</CardText>
			</Card>
		);
	});

	return (
		<>
			<div
				css={`
					margin-bottom: 48px;
					display: grid;
					grid-template-columns: minmax(auto, 400px) auto;
					@media (max-width: 768px) {
						grid-gap: 16px;
						grid-template-columns: auto;
					}
				`}
			>
				<Select
					isSearchable={false}
					options={[
						...categories.map((category) => ({
							label: category,
							value: category,
						})),
						{ label: 'All', value: 'All' },
					]}
					size={2}
					handleChange={(selected) => {
						setFilter({
							category: selected,
						});
					}}
					value={filter.category}
					iconSrc={chevronDown}
				/>
				<LinkCTA
					href='https://blog.headout.com/virtual-tour-world/'
					text='Travel From Home'
				/>
			</div>
			<Wrapper>
				{isMobile ? (
					<OverflowScroll>{cards}</OverflowScroll>
				) : (
					<NukaCarousel
						renderCenterRightControls={({
							nextSlide,
							currentSlide,
						}) => {
							if (
								currentTours.length <= 5 ||
								currentTours.length - currentSlide === 5
							) {
								return null;
							}
							return (
								<div
									onClick={nextSlide}
									css={`
										position: absolute;
										transform: translateY(50%);
										top: -90px;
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
										position: absolute;
										top: -40px;
										transform: rotate(-180deg)
											translateY(50%);
										left: -25px;
										cursor: pointer;
									`}
								>
									{CHEVRON_BUTTON}
								</div>
							);
						}}
						renderBottomCenterControls={() => null}
						slidesToShow={5}
						cellSpacing={12}
						className='mb-4'
					>
						{cards}
					</NukaCarousel>
				)}
			</Wrapper>
		</>
	);
};

export default SimpleCarousel;
