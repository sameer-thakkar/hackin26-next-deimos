// @ts-nocheck
import React from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { mapStateToProps } from 'Containers/common/cityCollectionsPage';

import BreadCrumb from 'Components/common/breadCrumb';
import Conditional from 'Components/common/conditional';
import DownloadAppSection from 'Components/common/downloadAppSection';
import LazyComponent from 'Components/common/lazyComponent';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import { SpaceBlock } from 'Components/common/spaceBlock';
import CollectionCard from 'Components/mobile/collectionCard';

import {
	getCityUrlAsPath,
	getCityUrlHref,
	getGlobalPageUrlAsPath,
	getGlobalPageUrlHref,
} from 'Utils/cityUtils';
import HelmetUtilities from 'Utils/helmetUtils';

import { CURRENT_PAGE_URL } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const HowHOWorksCarousel = dynamic(() =>
	import(
		/* webpackChunkName: "HowHOWorksCarousel" */ 'Components/common/HowHOWorksCarousel'
	).then(mod => mod.HowHOWorksCarousel),
);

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
	const urlSlugs = city.urlSlugs;
	const linkTexts = [
		strings.BREADCRUMB_HOME,
		strings.formatString(strings.THINGS_TO_DO_IN_CITY, cityDisplayName),
		strings.formatString(strings.PLACES_TO_VISIT.TITLE, cityDisplayName),
	];
	const linkUrls = [
		getGlobalPageUrlAsPath({ lang }),
		getCityUrlAsPath({ urlSlugs, lang }),
		CURRENT_PAGE_URL,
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

			<Conditional if={lang === 'en'}>
				<LazyComponent placeHolderHeight='417px'>
					<HowHOWorksCarousel isMobile />
				</LazyComponent>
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

export default connect(mapStateToProps)(CityCollectionsPage);
