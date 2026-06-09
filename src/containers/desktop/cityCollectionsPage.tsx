// @ts-nocheck
import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import { getCitiesMap as getZCitiesMap } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import BreadCrumb from 'Components/common/breadCrumb';
import Conditional from 'Components/common/conditional';
import DownloadAppSection from 'Components/common/downloadAppSection';
import HowHOWorksCarouselSlice from 'Components/common/howHOWorksCarouselSlice';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import { SpaceBlock } from 'Components/common/spaceBlock';
import CollectionCard from 'Components/desktop/collectionCard';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getCityUrlAsPath, getGlobalPageUrlAsPath } from 'Utils/cityUtils';
import { createSanitisedIdentifer } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import { getCollectionCardIdsByCityCode } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { CURRENT_PAGE_URL } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const CityCollectionWrapper = styled.div`
	display: flex;
	flex: 1;
	flex-direction: column;
	justify-content: flex-start;
`;

const HeadingSection = styled.div`
	width: 100%;
	max-width: 75rem;
	min-width: 62.5rem;
	margin: 3rem auto 0 auto;

	.collection-name {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
		color: ${colors.GREY['44']};
	}
`;

const CollectionCardsSection = styled.div`
	width: 100%;
	max-width: 75rem;
	min-width: 62.5rem;
	margin: 2rem auto 6rem auto;
	display: flex;
	flex-wrap: wrap;
	gap: 2rem 1.5rem;
	justify-content: space-between;

	&:after {
		content: '';
		flex: auto;
	}

	.collection-card {
		margin: 0;
	}
`;

const BreadCrumbContainer = styled.div`
	width: 100%;
	max-width: 75rem;
	margin: 0 auto 2rem;
`;

interface Props {
	helmFunctions: object;
	cityCode: string;
	query: {
		lang?: string;
	};
}

const CityCollectionsPage = ({ cityCode, helmetFunctions, query }: Props) => {
	const intl = useIntlAdapter();
	const lang = query?.lang;
	const collectionIds = useAppSelector(state =>
		getCollectionCardIdsByCityCode(state, cityCode),
	);
	const city = useZStore(state => getZCitiesMap(state)[cityCode]);
	const cityDisplayName = city?.displayName ?? '';
	const urlSlugs = city?.urlSlugs;
	const linkTexts = [
		intl.t('BREADCRUMB_HOME'),
		intl.formatMessage('THINGS_TO_DO_IN_CITY', cityDisplayName),
		intl.formatMessage('PLACES_TO_VISIT.TITLE', cityDisplayName),
	];
	const linkUrls = [
		getGlobalPageUrlAsPath({ lang }),
		getCityUrlAsPath({ urlSlugs, lang }),
		CURRENT_PAGE_URL,
	];
	const pageHeading = intl.formatMessage(
		'PLACES_TO_VISIT.TITLE',
		cityDisplayName,
	);

	const sectionIdentifier = createSanitisedIdentifer(pageHeading);
	const collectionCards = collectionIds.map((collectionId, index) => (
		<CollectionCard
			key={collectionId}
			id={collectionId}
			index={index}
			parentIdentifier={sectionIdentifier}
		/>
	));

	return (
		<CityCollectionWrapper>
			<HelmetUtilities {...helmetFunctions} />
			<HeadingSection>
				<LH1 className={'collection-name'}>{pageHeading}</LH1>
			</HeadingSection>
			<CollectionCardsSection>{collectionCards}</CollectionCardsSection>

			<Conditional if={lang === 'en'}>
				<HowHOWorksCarouselSlice
					sectionViewedEvent={
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED
					}
				/>
				<SpaceBlock space={4} />
			</Conditional>

			<BreadCrumbContainer>
				<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
			</BreadCrumbContainer>
			<DownloadAppSection />
		</CityCollectionWrapper>
	);
};

export default CityCollectionsPage;
