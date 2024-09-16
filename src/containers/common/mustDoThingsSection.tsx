import React from 'react';
import { connect } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
/* Containers, Components */
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import CollectionCard from 'Components/common/mustDoThingsCollectionCard';

import { trackEvent } from 'Utils/analytics';
import { createSanitisedIdentifer } from 'Utils/gen';
import {
	getCollectionCardById,
	getCollectionCardIdsByCityCode,
} from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { MUST_DO_THINGS_CARDS_COUNT } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SectionContainer = styled.div`
	min-width: 62.5rem;
	max-width: 75rem;
	margin: 4.5rem auto 0;

	@media (max-width: 768px) {
		min-width: auto;
		max-width: auto;
		margin: 3rem 1.5rem 4rem;

		.feed-section-header-title {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}
	}
`;

const CollectionsWrapper = styled.div`
	margin-top: 2rem;
	display: grid;
	grid-template-columns: 1fr 1fr;
	grid-row-gap: 4.5rem;
	grid-column-gap: 1.5rem;

	@media (max-width: 768px) {
		margin-top: 1.5rem;
		grid-template-columns: 1fr;
		grid-row-gap: 3rem;
		grid-column-gap: 0;
	}
`;

const ShowMoreButton = styled.button`
	display: block;
	margin: 3rem auto 0;
	padding: 0.6875rem 2.5rem 0.8125rem;
	border: 1px solid ${colors.GREY_DS.G2};
	border-radius: 0.5rem;
	background: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)};

	@media (max-width: 768px) {
		margin: 2rem 0 0;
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
	cityCategoryRank?: number;
}

const MustDoThingsSection = ({
	collectionsArray,
	cityName,
	lang,
	onScrollIntoView,
	cityCategoryRank,
}: PropTypes) => {
	const [shownCardsCount, setShownCardsCount] = React.useState<number>(
		MUST_DO_THINGS_CARDS_COUNT.MIN,
	);

	const showMaxCards = () => {
		setShownCardsCount(MUST_DO_THINGS_CARDS_COUNT.MAX);
		trackShowMoreClick();
	};

	const filteredCollections = collectionsArray.filter(
		collection => !!collection.subtext,
	);
	const sectionHeading = strings.formatString(
		strings.MUST_DO_THINGS_IN_CITY,
		cityName,
	);

	const trackShowMoreClick = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CITY_PAGE.CTA_CLICKED,
			[ANALYTICS_PROPERTIES.CTA_TYPE]: 'Expand',
			[ANALYTICS_PROPERTIES.SECTION]: sectionHeading,
		});
	};

	return (
		<Conditional
			if={filteredCollections.length >= MUST_DO_THINGS_CARDS_COUNT.MIN}
		>
			<SectionContainer className='must-do-section-container'>
				<FeedSectionHeader
					title={sectionHeading}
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
								parentIdentifier={createSanitisedIdentifer(
									sectionHeading,
								)}
								sectionDataPayload={
									cityCategoryRank
										? {
												[ANALYTICS_PROPERTIES.CITY_CATEGORY_RANK]:
													cityCategoryRank,
										  }
										: {}
								}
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
