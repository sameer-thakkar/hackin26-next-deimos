import { useCallback, useEffect, useRef, useState } from 'react';
import { shallowEqual, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import Link from 'next/link';

import { CategorySubCategoryIcon } from 'Components/common/categoriesAndSubCategories/style';
import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import RenderOneOf from 'Components/common/renderOneOf';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent, trackSectionViews } from 'Utils/analytics';
import { getCountryFlagUrl, getPersonaIconById } from 'Utils/imageUtils';
import {
	getCity,
	getCurrentCityCode,
	getCurrentLanguageCode,
	getDeviceType,
	getPersonaByCityAndId,
	getPersonas,
} from 'Utils/stateUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	PERSONA_PAGE,
} from 'Constants/analytics';
import { DEVICE_TYPE } from 'Constants/constants';

import {
	CarouselItem,
	Container,
	CountryInfoContainer,
	GradientOuterContainer,
	Heading,
	MobileCarousel,
	MobileImage,
	PersonaInfoContainer,
	PersonaInfoInnerContainer,
	SubHeading,
} from './styles';
import { TProps } from './types';

const DynamicWidthContentCarousel = dynamic(
	() => import('Components/desktop/dynamicWidthContentCarousel'),
);

const TopAttractionSection = dynamic(
	() => import('Components/desktop/topAttractionSection'),
);

const MobileTopAttractionSection = dynamic(
	() => import('Components/mobile/topAttractionSection'),
);

const Header = ({ currentPersonaId }: TProps) => {
	const [isTracked, setIsTracked] = useState(false);
	const ref = useRef(null);
	const isVisible = useOnScreen({
		ref,
	});

	useEffect(() => {
		if (isTracked || !isVisible) return;
		trackSectionViews(
			ANALYTICS_EVENTS.PERSONA.SECTION_VIEWED,
			PERSONA_PAGE.TOP_THINGS_TO_DO,
			1,
		)(ref);
		setIsTracked(true);
	}, [isVisible, isTracked]);

	const {
		personas: { isFetching, personaAffinities },
		currentCityCode,
		currentCityName,
		currentPersona,
		country,
		isDesktop,
		lang,
	} = useSelector(state => {
		const currentCityCode = getCurrentCityCode(state);
		const { displayName: currentCityName, country } = getCity(
			state,
			currentCityCode,
		);
		const currentPersona = getPersonaByCityAndId(
			state,
			currentCityCode,
			currentPersonaId,
		);
		const isDesktop = getDeviceType(state) === DEVICE_TYPE.DESKTOP;
		const lang = getCurrentLanguageCode(state);
		const personas = getPersonas(state, currentCityCode);
		return {
			personas,
			currentCityCode,
			currentPersona,
			currentCityName,
			country,
			isDesktop,
			lang,
		};
	}, shallowEqual);

	const scrollIntoView = useCallback(
		(element: Element) => {
			if (!isDesktop)
				element.scrollIntoView({
					behavior: 'smooth',
					block: 'nearest',
					inline: 'center',
				});
		},
		[isDesktop],
	);

	useEffect(() => {
		if (!personaAffinities) return;

		const currentPersonaElement = document.querySelector(
			`[data-persona-list-id="dpli-${currentPersonaId}"]`,
		);
		if (currentPersonaElement !== null)
			scrollIntoView(currentPersonaElement);
	}, [currentPersonaId, personaAffinities, scrollIntoView]);

	if (!currentPersona || isFetching) return null;

	const carouselItems = personaAffinities?.map(
		({ displayName, id, urlSlugs, name }, index) => (
			<Link href={urlSlugs[lang.toUpperCase()]} passHref>
				<CarouselItem
					$isActive={id === currentPersonaId}
					onClick={e => {
						scrollIntoView(e.currentTarget);
						trackEvent({
							eventName: ANALYTICS_EVENTS.PERSONA.FILTER_APPLIED,
							[ANALYTICS_PROPERTIES.PERSONA_TYPE]: name,
							[ANALYTICS_PROPERTIES.RANKING]: index + 1,
						});
					}}
					data-persona-list-id={`dpli-${id}`}
					aria-disabled={id === currentPersonaId}
				>
					<CategorySubCategoryIcon $svgUrl={getPersonaIconById(id)} />
					{displayName}
				</CarouselItem>
			</Link>
		),
	);

	return (
		<>
			<Conditional if={!isDesktop}>
				{currentPersona.image && (
					<MobileImage>
						<Image
							src={currentPersona.image.url}
							alt={
								currentPersona.image.metadata?.altText ??
								currentPersona.heading
							}
							height={240}
							width={384}
						/>
					</MobileImage>
				)}
			</Conditional>
			<GradientOuterContainer ref={ref}>
				<Container>
					<RenderOneOf positionalConditions={[isDesktop, !isDesktop]}>
						<DynamicWidthContentCarousel
							innerWrapperProps={{
								role: 'tablist',
							}}
						>
							{carouselItems}
						</DynamicWidthContentCarousel>
						<MobileCarousel>{carouselItems}</MobileCarousel>
					</RenderOneOf>
					<PersonaInfoContainer>
						<PersonaInfoInnerContainer>
							<CountryInfoContainer>
								<Image
									src={getCountryFlagUrl(country.code)}
									alt={country.displayName ?? 'country flag'}
									height={24}
									width={24}
									className='country-flag'
								/>
								<LSpan>
									{currentCityName}, {country.displayName}
								</LSpan>
							</CountryInfoContainer>
							<Heading>{currentPersona?.heading}</Heading>
							<SubHeading>{currentPersona?.subtext}</SubHeading>
						</PersonaInfoInnerContainer>
						{currentPersona.image && isDesktop && (
							<PersonaInfoInnerContainer className='persona-image-container'>
								<Image
									src={currentPersona.image.url}
									alt={
										currentPersona.image.metadata
											?.altText ?? currentPersona.heading
									}
									height={240}
									width={384}
								/>
							</PersonaInfoInnerContainer>
						)}
					</PersonaInfoContainer>
				</Container>
				<RenderOneOf positionalConditions={[isDesktop, !isDesktop]}>
					<TopAttractionSection
						lang={lang}
						cityCode={currentCityCode}
						cityName={currentCityName}
						personaId={currentPersonaId}
						hasTransparentBackground
						showCityNameInHeading={false}
					/>
					<MobileTopAttractionSection
						lang={lang}
						cityCode={currentCityCode}
						cityName={currentCityName}
						personaId={currentPersonaId}
						hasTransparentBackground
						showCityNameInHeading={false}
					/>
				</RenderOneOf>
			</GradientOuterContainer>
		</>
	);
};

export default Header;
