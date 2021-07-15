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

/* Constants */
import { strings } from 'Constants/strings';

/* Utilities */
import HelmetUtilities from 'Utils/helmetUtils';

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
	margin: 9.6em auto 0 auto;
	.collection-name {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
		color: ${colors.GREY['44']};
	}
`;

const CollectionCardsSection = styled.div`
	width: 100%;
	max-width: 120em;
	min-width: 100em;
	margin: 0 auto 9.6em auto;
	display: flex;
	flex-wrap: wrap;
	.collection-card {
		margin: 3.2em 2.4em 0 0;
		&:nth-child(6n) {
			margin: 3.2em 0 0 0;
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
