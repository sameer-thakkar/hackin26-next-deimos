// @ts-nocheck
/* Node Dependencies */
import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import { mapStateToProps } from 'Containers/common/cityCollectionsPage';
import CollectionCard from 'Components/mobile/collectionCard';

/* Constants */
import { strings } from 'Constants/strings';

/* Utilities */
import HelmetUtilities from 'Utils/helmetUtils';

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

interface Props {
	helmetFunctions: object;
	cityCode: string;
	cityDisplayName: string;
	collectionIds: Array<string>;
}

const CityCollectionsPage = (props: Props) => {
	const { helmetFunctions, collectionIds, cityDisplayName } = props;
	const collectionCards = collectionIds.map(collectionId => (
		<CollectionCard key={collectionId} id={collectionId} />
	));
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
		</CityCollectionWrapper>
	);
};

export default connect(mapStateToProps)(CityCollectionsPage);
