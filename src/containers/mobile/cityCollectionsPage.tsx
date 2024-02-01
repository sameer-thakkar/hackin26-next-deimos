// @ts-nocheck
import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { mapStateToProps } from 'Containers/common/cityCollectionsPage';

import BreadCrumb from 'Components/common/breadCrumb';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import CollectionCard from 'Components/mobile/collectionCard';

import {
	getCityUrlAsPath,
	getCityUrlHref,
	getGlobalPageUrlAsPath,
	getGlobalPageUrlHref,
} from 'Utils/cityUtils';
import { getDecodedUrlSlugs } from 'Utils/gen';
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
	margin: 2.4em 1.6em 0 1.6em;
	.collection-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

const CollectionCardsSection = styled.div`
	margin: 0 0.7em 4.8em 0.8em;
	display: flex;
	flex-wrap: wrap;

	.collection-card {
		margin: 2.4em 0.8em 0 0.8em;
		width: calc(50vw - 2.4em);
		.image-container {
			width: calc(50vw - 2.4em);
			height: calc((50vw - 2.4em) * 1.3292682927);
		}
	}
`;

const BreadcrumbContainer = styled.div`
	margin: 0 2.4rem 2.4rem;
`;

interface Props {
	helmetFunctions: object;
	cityCode: string;
	cityDisplayName: string;
	collectionIds: Array<string>;
	city: object;
}

const CityCollectionsPage = (props: Props) => {
	const { helmetFunctions, collectionIds, cityDisplayName, city, query } =
		props;
	const { lang } = query;
	const collectionCards = collectionIds.map(collectionId => (
		<CollectionCard key={collectionId} id={collectionId} />
	));
	const { cityCode } = city;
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
	const linkHrefs = [
		getGlobalPageUrlHref({ lang }),
		getCityUrlHref({ lang, cityCode }),
		'',
	];

	return (
		<CityCollectionWrapper>
			<HelmetUtilities {...helmetFunctions} />
			<HeadingSection>
				<LH1 className={'collection-name'}>
					{strings.formatString(
						strings.PLACES_TO_VISIT.TITLE,
						cityDisplayName,
					)}
				</LH1>
			</HeadingSection>
			<CollectionCardsSection>{collectionCards}</CollectionCardsSection>
			<BreadcrumbContainer>
				<BreadCrumb
					linkTexts={linkTexts}
					linkUrls={linkUrls}
					isMobile
				/>
			</BreadcrumbContainer>
		</CityCollectionWrapper>
	);
};

export default connect(mapStateToProps)(CityCollectionsPage);
