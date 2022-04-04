// @ts-nocheck
/* Node Dependencies */
import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import { mapStateToProps } from 'Containers/common/cityCollectionsPage';
import CollectionCard from 'Components/desktop/collectionCard';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import BreadCrumb from 'Components/common/breadCrumb';

/* Constants */
import { strings } from 'Constants/strings';

/* Utilities */
import HelmetUtilities from 'Utils/helmetUtils';
import {
	getCityUrlAsPath,
	getCityUrlHref,
	getGlobalPageUrlAsPath,
	getGlobalPageUrlHref,
} from 'Utils/cityUtils';

/* Redux Store/Thunks */

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Styled Components */
const CityCollectionWrapper = styled.div`
	display: flex;
	flex: 1;
	flex-direction: column;
	justify-content: flex-start;
`;

const HeadingSection = styled.div`
	width: 100%;
	max-width: 120em;
	min-width: 100em;
	margin: 4.8em auto 0 auto;
	.collection-name {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
		color: ${colors.GREY['44']};
	}
`;

const CollectionCardsSection = styled.div`
	width: 100%;
	max-width: 120em;
	min-width: 100em;
	margin: 3.2em auto 9.6em auto;
	display: flex;
	flex-wrap: wrap;
	gap: 3.2em 2.4em;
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
	max-width: 120rem;
	margin: 0 auto 3.2rem;
`;

interface Props {
	helmetFunctions: object;
	cityCode: string;
	cityDisplayName: string;
	collectionIds: Array<string>;
	city: object;
}

const CityCollectionsPage = (props: Props) => {
	const {
		helmetFunctions,
		collectionIds,
		cityDisplayName,
		query,
		city,
	} = props;
	const { lang } = query;
	const collectionCards = collectionIds.map(collectionId => (
		<CollectionCard key={collectionId} id={collectionId} />
	));
	const { cityCode, urlSlugs } = city;
	const linkTexts = [
		strings.BREADCRUMB_HOME,
		strings.formatString(strings.THINGS_TO_DO_IN_CITY, cityDisplayName),
		strings.formatString(strings.CITY_TOURIST_ATTRACTIONS, cityDisplayName),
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
						strings.TOP_ATTRACTION.ALL,
						cityDisplayName,
					)}
				</LH1>
			</HeadingSection>
			<CollectionCardsSection>{collectionCards}</CollectionCardsSection>
			<BreadCrumbContainer>
				<BreadCrumb
					linkTexts={linkTexts}
					linkUrls={linkUrls}
					linkHrefs={linkHrefs}
				/>
			</BreadCrumbContainer>
			<DownloadAppSection isMid />
		</CityCollectionWrapper>
	);
};

export default connect(mapStateToProps)(CityCollectionsPage);
