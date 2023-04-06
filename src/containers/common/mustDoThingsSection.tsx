import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
/* Containers, Components */
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import CollectionCard from 'Components/common/mustDoThingsCollectionCard';

import {
	getCollectionCardById,
	getCollectionCardIdsByCityCode,
} from 'Utils/stateUtils';

import { MUST_DO_THINGS_CARDS_COUNT } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SectionContainer = styled.div`
	min-width: 100em;
	max-width: 120em;
	margin: 7.2rem auto 0;

	@media (max-width: 768px) {
		min-width: auto;
		max-width: auto;
		margin: 4.8rem 2.4rem 6.4rem;

		.feed-section-header-title {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}
	}
`;

const CollectionsWrapper = styled.div`
	margin-top: 3.2rem;
	display: grid;
	grid-template-columns: 1fr 1fr;
	grid-row-gap: 7.2rem;
	grid-column-gap: 2.4rem;

	@media (max-width: 768px) {
		margin-top: 2.4rem;
		grid-template-columns: 1fr;
		grid-row-gap: 4.8rem;
		grid-column-gap: 0;
	}
`;

const ShowMoreButton = styled.button`
	display: block;
	margin: 4.8rem auto 0;
	padding: 1.1rem 4rem 1.3rem;
	border: 1px solid ${colors.GREY_DS.G2};
	border-radius: 0.8rem;
	background: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)};

	@media (max-width: 768px) {
		margin: 3.2rem 0 0;
		width: 100%;
	}
`;

interface PropTypes {
	cityName: string;
	lang: string;
	collectionsArray: Array<{
		id: number;
		subtext: string;
		cardImageUrl: string;
		displayName: string;
	}>;
	onScrollIntoView: () => void;
}

const MustDoThingsSection = ({
	collectionsArray,
	cityName,
	lang,
	onScrollIntoView,
}: PropTypes) => {
	const [shownCardsCount, setShownCardsCount] = React.useState<number>(
		MUST_DO_THINGS_CARDS_COUNT.MIN,
	);

	const showMaxCards = () =>
		setShownCardsCount(MUST_DO_THINGS_CARDS_COUNT.MAX);

	const filteredCollections = collectionsArray.filter(
		collection => !!collection.subtext,
	);
	return (
		<Conditional
			if={filteredCollections.length >= MUST_DO_THINGS_CARDS_COUNT.MIN}
		>
			<SectionContainer>
				<FeedSectionHeader
					title={strings.formatString(
						strings.MUST_DO_THINGS_IN_CITY,
						cityName,
					)}
					headingType='h2'
					onScrollIntoView={onScrollIntoView}
				/>
				<CollectionsWrapper>
					{filteredCollections
						.slice(0, shownCardsCount)
						.map((collection, index) => (
							<CollectionCard
								key={collection.id}
								index={index + 1}
								lang={lang}
								collectionInfo={collection}
							/>
						))}
				</CollectionsWrapper>
				{filteredCollections.length >= MUST_DO_THINGS_CARDS_COUNT.MAX &&
					shownCardsCount === MUST_DO_THINGS_CARDS_COUNT.MIN && (
						<ShowMoreButton onClick={showMaxCards}>
							{strings.SHOW_MORE}
						</ShowMoreButton>
					)}
			</SectionContainer>
		</Conditional>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { cityCode } = ownProps;
	const collectionIds = getCollectionCardIdsByCityCode(state, cityCode);
	const collectionsArray = collectionIds.map((collectionId: any) =>
		getCollectionCardById(state, collectionId),
	);
	return {
		collectionsArray,
	};
};

export default connect(mapStateToProps)(MustDoThingsSection);
