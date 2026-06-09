import { useRef } from 'react';
import { shallowEqual } from 'react-redux';
import dynamic from 'next/dynamic';
import {
	getCurrentCity,
	getCurrentCityCode,
} from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import {
	Swiper,
	type TSwiperRefActions,
} from '@headout/espeon/components/common/CustomSwiper';

import {
	Container,
	Gallery,
	GalleryItem as StyledGalleryItem,
	Heading,
	HeadingContainer,
	InnerContainer,
	personaAffinitySlidesWrapperOverrideStyles,
} from 'Containers/common/personaAffinity/entryBox/styles';
import type {
	TGalleryItemProps,
	TPersonaEntryBoxProps,
} from 'Containers/common/personaAffinity/entryBox/types';
import PersonaImage from 'Containers/common/personaAffinity/image';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { trackEvent } from 'Utils/analytics';
import {
	getCurrentLanguageCode,
	getDeviceType,
	getPersonas,
} from 'Utils/stateUtils';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';
import { getApiString } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { DEVICE_TYPE } from 'Constants/constants';

const NavigationButtons = dynamic(
	() => import('Components/desktop/navigationButtons'),
);

const IMAGE_HEIGHT = 160;
const IMAGE_WIDTH = 258;

const GalleryItem = ({
	persona: { displayName, urlSlugs, image, heading, name },
	lang,
	rank,
}: TGalleryItemProps) => {
	const url = urlSlugs[getApiString(lang) || 'EN'];
	const handleClick = () => {
		window.open(url, '_blank');
		trackEvent({
			eventName: ANALYTICS_EVENTS.PERSONA.SELECTED,
			[ANALYTICS_PROPERTIES.RANKING]: rank,
			[ANALYTICS_PROPERTIES.PERSONA_TYPE]: name,
		});
	};

	return (
		<StyledGalleryItem
			data-qa-marker={`qaid-persona-affinity-item-${rank}`}
			onClick={handleClick}
		>
			<PersonaImage
				displayName={displayName}
				imageUrl={image?.url}
				height={IMAGE_HEIGHT}
				width={IMAGE_WIDTH}
				alt={image?.metadata?.altText ?? heading}
				url={url}
				useAsLink
			/>
		</StyledGalleryItem>
	);
};

const PersonaAffinityEntryBox = ({
	onScrollIntoView,
}: TPersonaEntryBoxProps) => {
	const intl = useIntlAdapter();
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();
	const swiperRef = useRef<TSwiperRefActions>(null);
	const currentCityCode = useZStore(getCurrentCityCode) || '';

	const {
		isDesktop,
		lang,
		personas: { isFetching = true, personaAffinities = [] } = {},
	} = useAppSelector(state => {
		const isDesktop = getDeviceType(state) === DEVICE_TYPE.DESKTOP;
		const personas = getPersonas(state, currentCityCode);
		const lang = (getCurrentLanguageCode(state) as string).toUpperCase();
		return { isDesktop, personas, lang };
	}, shallowEqual);
	const cityName = useZStore(state => getCurrentCity(state)?.displayName);

	const sectionHeading = intl.formatMessage(
		'PERSONA_AFFINITY.SECTION_HEADING',
		cityName || '',
	);

	const handlePrev = () => {
		swiperRef.current?.prevSlide();
		trackSwiperArrowClick('backward');
	};

	const handleNext = () => {
		swiperRef.current?.nextSlide();
		trackSwiperArrowClick('forward');
	};

	const trackSwiperArrowClick = (direction: 'forward' | 'backward') => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CAROUSEL.CHEVRON_CLICKED,
			[ANALYTICS_PROPERTIES.DIRECTION]:
				capitalizeOnlyFirstLetter(direction),
			[ANALYTICS_PROPERTIES.SECTION]: sectionHeading,
		});
	};

	if (isFetching || !personaAffinities || personaAffinities.length <= 2)
		return null;

	const galleryItems = personaAffinities.map((persona, index) => (
		<GalleryItem
			persona={persona}
			lang={lang}
			rank={index + 1}
			key={`persona-galleryitem-${persona.id}`}
		/>
	));

	return (
		<Container data-qa-marker='qaid-persona-affinity-container'>
			<InnerContainer>
				<TrackScrollIntoView callback={onScrollIntoView}>
					<HeadingContainer className='core-section-header-container'>
						<Heading data-qa-marker='qaid-persona-affinity-heading'>
							{sectionHeading}
						</Heading>
						<Conditional if={isDesktop && galleryItems.length > 4}>
							<NavigationButtons
								showLeftArrow={showLeftArrow}
								showRightArrow={showRightArrow}
								prevSlide={handlePrev}
								nextSlide={handleNext}
							/>
						</Conditional>
					</HeadingContainer>
				</TrackScrollIntoView>
				<RenderOneOf positionalConditions={[isDesktop, !isDesktop]}>
					<Swiper
						slidesToScrollBy={4}
						slidesToShow={4}
						swiperRef={swiperRef}
						onSlideChanged={onSlideChanged}
						wrapperOverrideStyles={
							isDesktop
								? personaAffinitySlidesWrapperOverrideStyles
								: {}
						}
					>
						{galleryItems}
					</Swiper>
					<Gallery $singleRow={galleryItems.length <= 3}>
						{galleryItems}
					</Gallery>
				</RenderOneOf>
			</InnerContainer>
		</Container>
	);
};

export default PersonaAffinityEntryBox;
