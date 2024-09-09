// @ts-nocheck
import React from 'react';
import { connect } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { mapStateToProps } from 'Containers/common/cityCollectionsPage';

import BreadCrumb from 'Components/common/breadCrumb';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import CollectionCard from 'Components/desktop/collectionCard';
import DownloadAppSection from 'Components/desktop/downloadAppSection';

import {
	getCityUrlAsPath,
	getCityUrlHref,
	getGlobalPageUrlAsPath,
	getGlobalPageUrlHref,
} from 'Utils/cityUtils';
import { createSanitisedIdentifer, getDecodedUrlSlugs } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';

import { strings } from 'Constants/strings';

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
	helmetFunctions: object;
	cityCode: string;
	cityDisplayName: string;
	collectionIds: Array<string>;
	city: object;
}

const CityCollectionsPage = (props: Props) => {
	const { helmetFunctions, collectionIds, cityDisplayName, query, city } =
		props;
	const { lang } = query;

	const urlSlugs = getDecodedUrlSlugs(city.urlSlugs);
	const linkTexts = [
		strings.BREADCRUMB_HOME,
		strings.formatString(strings.THINGS_TO_DO_IN_CITY, cityDisplayName),
		strings.formatString(strings.PLACES_TO_VISIT.TITLE, cityDisplayName),
	];
	const linkUrls = [
		getGlobalPageUrlAsPath({ lang }),
		getCityUrlAsPath({ urlSlugs, lang }),
		'',
	];
	const pageHeading = strings.formatString(
		strings.PLACES_TO_VISIT.TITLE,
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
			<BreadCrumbContainer>
				<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
			</BreadCrumbContainer>
			<DownloadAppSection isMid />
		</CityCollectionWrapper>
	);
};

export default connect(mapStateToProps)(CityCollectionsPage);
