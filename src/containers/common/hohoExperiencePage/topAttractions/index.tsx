import { useRef } from 'react';
import { useSelector } from 'react-redux';

import { Gallery } from 'Containers/common/personaAffinity/entryBox/styles';

import Conditional from 'Components/common/conditional';
import { Swiper } from 'Components/common/customSwiper';
import { SwiperRefActions } from 'Components/common/customSwiper/interface';
import RenderOneOf from 'Components/common/renderOneOf';
import NavigationButtons from 'Components/desktop/navigationButtons';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { getDeviceType } from 'Utils/stateUtils';

import { DEVICE_TYPE } from 'Constants/constants';

import AttractionCard from './attractionCard';
import {
	CarouselContainer,
	CarouselSection,
	HeadingContainer,
	SectionHeading,
	SwiperContainer,
} from './styles';

const AttractionsCarousel = () => {
	const isDesktop =
		useSelector(state => getDeviceType(state)) === DEVICE_TYPE.DESKTOP;
	const attractionsList = [
		{
			name: 'Wellington Arch',
			imageUrl:
				'https://cdn-imgix.headout.com/microbrands-content-image/image/bbbc3a9ba82a0439c73d2f46137a505a-Hop-On-Hop-Off%20Tour%20%2B%20Camp%20Nou%20Tickets.jpg',
			stopName: 'Hard Rock Cafe',
		},
		{
			name: 'La Rambla',
			imageUrl:
				'https://cdn-imgix.headout.com/microbrands-content-image/image/6f1f7796cfc88be70adc849d31ffd309-Las%20Ramblas.jpg',
			stopName: 'Hard Rock Cafe',
		},
		{
			name: 'Barcelona Cathedral',
			imageUrl:
				'https://cdn-imgix.headout.com/media/images/6778c70484474ec09b68b67a7e96829c-Cathedral%20of%20Barcelona.jpg',
			stopName: 'Hard Rock Cafe',
		},
		{
			name: 'Poble Espanyol',
			imageUrl:
				'https://cdn-imgix.headout.com/media/images/049b2c53736d2d8ccdd162d3893a8b97-17255-barcelona-poble-espanyol-10.jpg',
			stopName: 'Hard Rock Cafe',
		},
		{
			name: 'Wellington Arch',
			imageUrl:
				'https://cdn-imgix.headout.com/microbrands-content-image/image/bbbc3a9ba82a0439c73d2f46137a505a-Hop-On-Hop-Off%20Tour%20%2B%20Camp%20Nou%20Tickets.jpg',
			stopName: 'Hard Rock Cafe',
		},
		{
			name: 'La Rambla',
			imageUrl:
				'https://cdn-imgix.headout.com/microbrands-content-image/image/6f1f7796cfc88be70adc849d31ffd309-Las%20Ramblas.jpg',
			stopName: 'Hard Rock Cafe',
		},
		{
			name: 'Barcelona Cathedral',
			imageUrl:
				'https://cdn-imgix.headout.com/media/images/6778c70484474ec09b68b67a7e96829c-Cathedral%20of%20Barcelona.jpg',
			stopName: 'Hard Rock Cafe',
		},
		{
			name: 'Poble Espanyol',
			imageUrl:
				'https://cdn-imgix.headout.com/media/images/049b2c53736d2d8ccdd162d3893a8b97-17255-barcelona-poble-espanyol-10.jpg',
			stopName: 'Hard Rock Cafe',
		},
		{
			name: 'Wellington Arch',
			imageUrl:
				'https://cdn-imgix.headout.com/microbrands-content-image/image/bbbc3a9ba82a0439c73d2f46137a505a-Hop-On-Hop-Off%20Tour%20%2B%20Camp%20Nou%20Tickets.jpg',
			stopName: 'Hard Rock Cafe',
		},
		{
			name: 'La Rambla',
			imageUrl:
				'https://cdn-imgix.headout.com/microbrands-content-image/image/6f1f7796cfc88be70adc849d31ffd309-Las%20Ramblas.jpg',
			stopName: 'Hard Rock Cafe',
		},
		{
			name: 'Barcelona Cathedral',
			imageUrl:
				'https://cdn-imgix.headout.com/media/images/6778c70484474ec09b68b67a7e96829c-Cathedral%20of%20Barcelona.jpg',
			stopName: 'Hard Rock Cafe',
		},
		{
			name: 'Poble Espanyol',
			imageUrl:
				'https://cdn-imgix.headout.com/media/images/049b2c53736d2d8ccdd162d3893a8b97-17255-barcelona-poble-espanyol-10.jpg',
			stopName: 'Hard Rock Cafe',
		},
		{
			name: 'Wellington Arch',
			imageUrl:
				'https://cdn-imgix.headout.com/microbrands-content-image/image/bbbc3a9ba82a0439c73d2f46137a505a-Hop-On-Hop-Off%20Tour%20%2B%20Camp%20Nou%20Tickets.jpg',
			stopName: 'Hard Rock Cafe',
		},
		{
			name: 'La Rambla',
			imageUrl:
				'https://cdn-imgix.headout.com/microbrands-content-image/image/6f1f7796cfc88be70adc849d31ffd309-Las%20Ramblas.jpg',
			stopName: 'Hard Rock Cafe',
		},
		{
			name: 'Barcelona Cathedral',
			imageUrl:
				'https://cdn-imgix.headout.com/media/images/6778c70484474ec09b68b67a7e96829c-Cathedral%20of%20Barcelona.jpg',
			stopName: 'Hard Rock Cafe',
		},
		{
			name: 'Poble Espanyol',
			imageUrl:
				'https://cdn-imgix.headout.com/media/images/049b2c53736d2d8ccdd162d3893a8b97-17255-barcelona-poble-espanyol-10.jpg',
			stopName: 'Hard Rock Cafe',
		},
	];
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();
	const swiperRef = useRef<SwiperRefActions>(null);

	const topAttractions = attractionsList.map((attraction, index) => (
		<AttractionCard
			{...attraction}
			index={index}
			isMobile={!isDesktop}
			key={attraction.name}
		/>
	));
	return (
		<CarouselSection>
			<CarouselContainer>
				<HeadingContainer>
					<SectionHeading>
						Top attractions covered on route
					</SectionHeading>
					<Conditional if={isDesktop && topAttractions.length > 4}>
						<NavigationButtons
							showLeftArrow={showLeftArrow}
							showRightArrow={showRightArrow}
							prevSlide={swiperRef.current?.prevSlide}
							nextSlide={swiperRef.current?.nextSlide}
						/>
					</Conditional>
				</HeadingContainer>
				<SwiperContainer>
					<RenderOneOf positionalConditions={[isDesktop, !isDesktop]}>
						<Swiper
							slidesToScrollBy={5}
							slidesToShow={5}
							swiperRef={swiperRef}
							onSlideChanged={onSlideChanged}
						>
							{topAttractions}
						</Swiper>
						<Gallery $singleRow={true}>{topAttractions}</Gallery>
					</RenderOneOf>
				</SwiperContainer>
			</CarouselContainer>
		</CarouselSection>
	);
};
export default AttractionsCarousel;
