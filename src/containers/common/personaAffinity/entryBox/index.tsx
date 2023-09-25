import { useRef } from 'react';
import { shallowEqual, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import Link from 'next/link';

import Conditional from 'Components/common/conditional';
import { Swiper } from 'Components/common/customSwiper';
import type { SwiperRefActions } from 'Components/common/customSwiper/interface';
import Image from 'Components/common/image';
import RenderOneOf from 'Components/common/renderOneOf';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { trackEvent } from 'Utils/analytics';
import {
	getCurrentCityCode,
	getCurrentLanguageCode,
	getDeviceType,
	getPersonas,
} from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { DEVICE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import {
	Container,
	Gallery,
	GalleryItem as StyledGalleryItem,
	Heading,
	HeadingContainer,
	InnerContainer,
	PersonaImage,
	PersonaTitle,
	SwiperItemContainer,
} from './styles';
import type { TGalleryItemProps } from './types';

const NavigationButtons = dynamic(
	() => import('Components/desktop/navigationButtons'),
);

const IMAGE_HEIGHT = 180;
const IMAGE_WIDTH = 282;

const GalleryItem = ({
	persona: { displayName, urlSlugs, image, heading, name },
	lang,
	rank,
}: TGalleryItemProps) => {
	return (
		<Link href={urlSlugs[lang]} passHref>
			<StyledGalleryItem
				as={'a'}
				onClick={() =>
					trackEvent({
						eventName: ANALYTICS_EVENTS.PERSONA.SELECTED,
						[ANALYTICS_PROPERTIES.RANKING]: rank,
						[ANALYTICS_PROPERTIES.PERSONA_TYPE]: name,
					})
				}
			>
				{image && (
					<PersonaImage>
						<Image
							src={image.url}
							height={IMAGE_HEIGHT}
							width={IMAGE_WIDTH}
							alt={image.metadata?.altText ?? heading}
						/>
					</PersonaImage>
				)}
				<PersonaTitle>{displayName}</PersonaTitle>
			</StyledGalleryItem>
		</Link>
	);
};

const PersonaAffinityEntryBox = () => {
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();
	const swiperRef = useRef<SwiperRefActions>(null);

	const {
		isDesktop,
		lang,
		personas: { isFetching = true, personaAffinities = [] },
	} = useSelector(state => {
		const isDesktop = getDeviceType(state) === DEVICE_TYPE.DESKTOP;
		const currentCity = getCurrentCityCode(state);
		const personas = getPersonas(state, currentCity);
		const lang = (getCurrentLanguageCode(state) as string).toUpperCase();
		return { isDesktop, personas, lang };
	}, shallowEqual);

	if (isFetching || !personaAffinities || personaAffinities.length <= 2)
		return null;

	const galleryItems = personaAffinities.map((persona, index) => (
		<GalleryItem persona={persona} lang={lang} rank={index + 1} />
	));

	const greaterHalf = Math.ceil(galleryItems.length / 2);

	let swiperItems: Array<JSX.Element> = [];
	if (galleryItems.length < 8) {
		swiperItems = galleryItems;
	} else {
		const elements = new Array<Array<JSX.Element>>(greaterHalf);
		for (let index = 0; index < galleryItems.length; index++) {
			const element = galleryItems[index];
			const colIndex = Math.floor(index / 2);
			if (!elements[colIndex]) elements[colIndex] = [element];
			else elements[colIndex].push(element);
		}
		swiperItems = elements.map(columnElements => (
			<SwiperItemContainer>{columnElements}</SwiperItemContainer>
		));
	}

	return (
		<Container>
			<InnerContainer>
				<HeadingContainer>
					<Heading>
						{strings.PERSONA_AFFINITY.SECTION_HEADING}
					</Heading>
					<Conditional
						if={
							isDesktop &&
							galleryItems.length > 4 &&
							galleryItems.length !== 8
						}
					>
						<NavigationButtons
							showLeftArrow={showLeftArrow}
							showRightArrow={showRightArrow}
							prevSlide={swiperRef.current?.prevSlide}
							nextSlide={swiperRef.current?.nextSlide}
						/>
					</Conditional>
				</HeadingContainer>
				<RenderOneOf positionalConditions={[isDesktop, !isDesktop]}>
					<Swiper
						slidesToScrollBy={4}
						slidesToShow={4}
						swiperRef={swiperRef}
						onSlideChanged={onSlideChanged}
					>
						{swiperItems}
					</Swiper>
					<Gallery>{galleryItems}</Gallery>
				</RenderOneOf>
			</InnerContainer>
		</Container>
	);
};

export default PersonaAffinityEntryBox;
