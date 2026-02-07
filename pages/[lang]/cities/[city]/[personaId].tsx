import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { css } from '@headout/pixie/css';

import withPageError from 'HOC/withPageError';

import FilterBox from 'Containers/common/personaAffinity/filterBox';
import Header from 'Containers/common/personaAffinity/header';

import BreadCrumb from 'Components/common/breadCrumb';
import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import Heading from 'Components/common/heading';
import LazyComponent from 'Components/common/lazyComponent';
import RenderOneOf from 'Components/common/renderOneOf';
import { SpaceBlock } from 'Components/common/spaceBlock';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import NearByCitiesCarousel from 'Components/desktop/nearByCitiesCarousel';

import { trackEvent, trackSectionViews } from 'Utils/analytics';
import { getCityUrlAsPath, getGlobalPageUrlAsPath } from 'Utils/cityUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import { getInitialProps } from 'Utils/persona';
import {
	getCurrentCity,
	getCurrentCityCode,
	getPersonaByCityAndId,
	getPersonaReviews,
} from 'Utils/stateUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	PERSONA_PAGE,
} from 'Constants/analytics';
import { CURRENT_PAGE_URL } from 'Constants/constants';
import { strings } from 'Constants/strings';

const ReviewSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "ReviewSection" */ 'Components/common/reviewSection'
		),
);
const HorizontalCityCardList = dynamic(
	() =>
		import(
			/* webpackChunkName: "HorizontalCityCardList" */ 'Components/mobile/horizontalCityCardList'
		),
);
const HowHOWorksCarousel = dynamic(() =>
	import(
		/* webpackChunkName: "HowHOWorksCarousel" */ 'Components/common/HowHOWorksCarousel'
	).then(mod => mod.HowHOWorksCarousel),
);

const PersonaPageComponentsWrapper = styled.div`
	margin: auto auto 3.75rem;
	max-width: 75rem;
	width: 100%;

	@media (max-width: 768px) {
		margin: 0;

		.feed-section-header-title {
			margin: 0 1rem 1.5rem;
		}
	}
`;

const BreadCrumbContainer = styled.div`
	width: 100%;
	max-width: 75rem;
	margin: 1.5rem auto 0;

	@media (max-width: 768px) {
		margin: 1.5rem 0;
		padding-left: 1rem;
	}
`;

type TPersonaPageProps = {
	cityCode: string;
	error?: any;
	statusCode?: number;
	personaId: number;
	isDesktop?: boolean;
	lang: string;
	helmetFunctions: any;
	nearByCityCodes: any;
	citiesMap: any;
	location: object;
	paginationParams: string;
};

const PersonaPage = ({
	cityCode,
	isDesktop,
	lang,
	helmetFunctions,
	nearByCityCodes,
	citiesMap,
	personaId,
	location,
	paginationParams,
}: TPersonaPageProps) => {
	const {
		currentCityName,
		currentPersonaName,
		cityUrlSlugs,
		shouldShowReviewSection,
		currentPersonaType,
	} = useSelector(state => {
		const currentCityName = getCurrentCity(state)?.displayName;
		const cityUrlSlugs = getCurrentCity(state)?.urlSlugs;
		const currentCityCode = getCurrentCityCode(state);
		const { displayName: currentPersonaName, name: currentPersonaType } =
			getPersonaByCityAndId(state, currentCityCode, personaId) ?? {
				displayName: '',
				name: '',
			};

		const shouldShowReviewSection =
			(getPersonaReviews(state, currentCityCode!, personaId)?.reviews
				.length ?? 0) >= 4;

		return {
			currentCityName,
			currentPersonaType,
			currentPersonaName,
			cityUrlSlugs,
			shouldShowReviewSection,
		};
	});

	const linkTexts = [
		strings.BREADCRUMB_HOME,
		strings.formatString(strings.THINGS_TO_DO_IN_CITY, currentCityName),
		currentPersonaName,
	];
	const linkUrls = [
		getGlobalPageUrlAsPath({ lang }),
		getCityUrlAsPath({ urlSlugs: cityUrlSlugs, lang }),
		CURRENT_PAGE_URL,
	];

	useEffect(() => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.PERSONA.PAGE_VIEWED,
			[ANALYTICS_PROPERTIES.PERSONA_TYPE]: currentPersonaType,
		});
	}, [currentPersonaType]);

	const breadcrumbs = (
		<BreadCrumbContainer>
			<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
		</BreadCrumbContainer>
	);

	return (
		<>
			<HelmetUtilities {...helmetFunctions} />
			<Conditional if={isDesktop}>{breadcrumbs}</Conditional>
			<Header currentPersonaId={personaId} />
			<SpaceBlock space={isDesktop ? 5.3 : 3.2} />
			<FilterBox
				currentPersonaId={personaId}
				location={location}
				paginationParams={paginationParams}
			/>
			<Conditional if={shouldShowReviewSection}>
				<ReviewSection
					city={cityCode}
					lang={lang}
					isMobile={!isDesktop}
					persona={personaId}
					overrideStyles={{
						root: css.raw({
							'@media (max-width: 768px)': {
								marginTop: '0',
							},
						}),
					}}
				/>
			</Conditional>
			<ThingsToDoSection
				cityDisplayName={currentCityName}
				cityCode={cityCode}
				lang={lang}
				onScrollIntoView={trackSectionViews(
					ANALYTICS_EVENTS.PERSONA.SECTION_VIEWED,
					PERSONA_PAGE.BROWSE_BY_THEMES,
					4,
				)}
				showStarredCategories
				isMobile={!isDesktop}
				mwebPagePadding='16px'
			/>
			<PersonaPageComponentsWrapper>
				<RenderOneOf
					positionalConditions={[Boolean(isDesktop), !isDesktop]}
				>
					<>
						<SpaceBlock space={6} />
						<NearByCitiesCarousel
							onScrollIntoView={trackSectionViews(
								ANALYTICS_EVENTS.PERSONA.SECTION_VIEWED,
								PERSONA_PAGE.NEARBY_CITIES,
								5,
							)}
						/>
					</>
					<>
						<TrackScrollIntoView
							callback={trackSectionViews(
								ANALYTICS_EVENTS.PERSONA.SECTION_VIEWED,
								PERSONA_PAGE.NEARBY_CITIES,
								5,
							)}
						>
							<Heading className='feed-elements-heading core-section-header-container'>
								<FeedSectionHeader
									title={strings.NEARBY_CITIES_TO_EXPLORE}
									headingType='h2'
								/>
							</Heading>
						</TrackScrollIntoView>
						<HorizontalCityCardList
							paramLang={lang}
							cityCodes={nearByCityCodes}
							citiesMap={citiesMap}
							// @ts-expect-error TS(2322): Type '{ paramLang: any; cityCodes: any; citiesMap:... Remove this comment to see the full error message
							imageInView={4}
							showViewAll={true}
							showChevron={true}
							isNearbyCities
						/>
					</>
				</RenderOneOf>
			</PersonaPageComponentsWrapper>
			<Conditional if={lang === 'en'}>
				<Conditional if={!isDesktop}>
					<SpaceBlock space={3} />
				</Conditional>
				<LazyComponent placeHolderHeight='417px'>
					<HowHOWorksCarousel isMobile={!isDesktop} />
				</LazyComponent>
				<Conditional if={!isDesktop}>
					<SpaceBlock space={3} />
				</Conditional>
			</Conditional>
			<Conditional if={!isDesktop}>{breadcrumbs}</Conditional>
		</>
	);
};

PersonaPage.getInitialProps = getInitialProps;

export default withPageError(PersonaPage);
