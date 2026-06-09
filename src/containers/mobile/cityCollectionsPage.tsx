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
import CollectionCard from 'Components/mobile/collectionCard';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getCityUrlAsPath, getGlobalPageUrlAsPath } from 'Utils/cityUtils';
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
	margin: 1.5rem 1rem 0 1rem;
	.collection-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

const CollectionCardsSection = styled.div`
	margin: 0 0.4375rem 3rem 0.5rem;
	display: flex;
	flex-wrap: wrap;

	.collection-card {
		margin: 1.5rem 0.5rem 0 0.5rem;
		width: calc(50vw - 1.5rem);
		.image-container {
			width: calc(50vw - 1.5rem);
			height: calc((50vw - 1.5rem) * 1.3292682927);
		}
	}
`;

const BreadcrumbContainer = styled.div`
	margin: 0 1.5rem 1.5rem;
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
	const collectionCards = collectionIds.map(collectionId => (
		<CollectionCard key={collectionId} id={collectionId} />
	));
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

	return (
		<CityCollectionWrapper>
			<HelmetUtilities {...helmetFunctions} />
			<HeadingSection>
				<LH1 className={'collection-name'}>
					{intl.formatMessage(
						'PLACES_TO_VISIT.TITLE',
						cityDisplayName,
					)}
				</LH1>
			</HeadingSection>
			<CollectionCardsSection>{collectionCards}</CollectionCardsSection>

			<Conditional if={lang === 'en'}>
				<HowHOWorksCarouselSlice
					isMobile
					sectionViewedEvent={
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED
					}
				/>
				<SpaceBlock space={3} />
			</Conditional>

			<BreadcrumbContainer>
				<BreadCrumb
					linkTexts={linkTexts}
					linkUrls={linkUrls}
					isMobile
				/>
			</BreadcrumbContainer>
			<DownloadAppSection />
		</CityCollectionWrapper>
	);
};

export default CityCollectionsPage;
