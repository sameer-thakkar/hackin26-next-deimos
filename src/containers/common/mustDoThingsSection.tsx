import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

// eslint-disable-next-line import/namespace
import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
/* Containers, Components */
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import CollectionCard from 'Components/common/mustDoThingsCollectionCard';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { createSanitisedIdentifer } from 'Utils/gen';
import {
	getCollectionCardById,
	getCollectionCardIdsByCityCode,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { MUST_DO_THINGS_CARDS_COUNT } from 'Constants/constants';

const SectionContainer = styled.div`
	min-width: 62.5rem;
	max-width: 75rem;
	margin: 4.5rem auto 0;

	@media (max-width: 768px) {
		min-width: auto;
		max-width: auto;
		margin: 3rem 1.5rem 4rem;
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

const buttonContainerStyles = css({
	marginTop: 'space.24',

	'@media (min-width: 768px)': {
		margin: 'token(spacing.space.32) auto 0',
		width: 'fit-content',
		minWidth: '11.25rem',
	},
});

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
	const intl = useIntlAdapter();
	const [shownCardsCount, setShownCardsCount] = React.useState<number>(
		MUST_DO_THINGS_CARDS_COUNT.MIN,
	);
	const firstNewCardRef = React.useRef<HTMLDivElement>(null);
	const prevShownCount = React.useRef(MUST_DO_THINGS_CARDS_COUNT.MIN);

	React.useEffect(() => {
		if (
			prevShownCount.current === MUST_DO_THINGS_CARDS_COUNT.MIN &&
			shownCardsCount === MUST_DO_THINGS_CARDS_COUNT.MAX
		) {
			requestAnimationFrame(() => {
				firstNewCardRef.current?.focus({ preventScroll: true });
			});
		}
		prevShownCount.current = shownCardsCount;
	}, [shownCardsCount]);

	const showMaxCards = () => {
		setShownCardsCount(MUST_DO_THINGS_CARDS_COUNT.MAX);
		trackShowMoreClick();
	};

	const filteredCollections = collectionsArray.filter(
		collection => !!collection.subtext,
	);
	const sectionHeading = intl.formatMessage(
		'MUST_DO_THINGS_IN_CITY',
		cityName,
	);

	const trackShowMoreClick = () => {
		trackEvent({
			eventName:
				ANALYTICS_EVENTS.CITY_PAGE.SHOW_MORE_COLLECTIONS_CTA_CLICKED,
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
							<div
								key={collection.id}
								ref={
									index === MUST_DO_THINGS_CARDS_COUNT.MIN
										? firstNewCardRef
										: undefined
								}
								tabIndex={
									index === MUST_DO_THINGS_CARDS_COUNT.MIN
										? -1
										: undefined
								}
							>
								<CollectionCard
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
									variant='default'
								/>
							</div>
						))}
				</CollectionsWrapper>
				{filteredCollections.length >= MUST_DO_THINGS_CARDS_COUNT.MAX &&
					shownCardsCount === MUST_DO_THINGS_CARDS_COUNT.MIN && (
						<div className={buttonContainerStyles}>
							<Button
								as={'button'}
								state={'default'}
								btnType={'black'}
								variant={'secondary'}
								primaryText={intl.t('SHOW_MORE')}
								onClick={showMaxCards}
								data-qa-marker={'show-more-must-do-things'}
								data-qa-id={'show-more-must-do-things'}
							/>
						</div>
					)}
			</SectionContainer>
		</Conditional>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { cityCode } = ownProps;
	const collectionIds = getCollectionCardIdsByCityCode(state, cityCode) ?? [];
	const collectionsArray = collectionIds.map((collectionId: any) =>
		getCollectionCardById(state, collectionId),
	);
	return {
		collectionsArray,
	};
};

const ConnectedMustDoThingsSection = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	return (
		<MustDoThingsSection
			{...ownProps}
			{...stateProps}
			dispatch={dispatch}
		/>
	);
};

export default ConnectedMustDoThingsSection;
