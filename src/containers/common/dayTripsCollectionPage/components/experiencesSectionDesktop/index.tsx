import { useCallback, useEffect, useMemo, useRef } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';

import { CardGrid } from '@headout/espeon/components/common/CardGrid';
import { cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import WhyDayTripsWithHoSection from 'Components/common/WhyDayTripsWithHoSection';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import type { DayTripsCollectionPageOwnPropsType } from 'Utils/dayTripCollectionUtils';
import { getProductListByCityCode } from 'Utils/stateUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
	LAYOUT_STYLE,
} from 'Constants/analytics';
import { PAGE_TYPE } from 'Constants/constants';

import { MAX_FULL_WIDTH_PRODUCT_CARDS } from '../../constants';
import type { TExperiencesSectionProps } from '../../types';
import { canShowFullWidthCards, getFilteredProductIdsByTTD } from '../../utils';

import { experiencesSectionStylesRecipe } from './styles';

const FullWidthProductCard = dynamic(
	() =>
		import(
			/* webpackChunkName: 'FullWidthProductCard' */ 'Containers/desktop/fullWidthProductCard'
		),
);

const CollectionProductCard = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CollectionProductCard' */ 'Containers/mobile/collectionProductCard' // TODO: move this component to common instead of mobile
		),
);

const ExperiencesSection = (props: TExperiencesSectionProps) => {
	const {
		setShowFloatingActionButton,
		collectionsInfo,
		highlightTGID,
		hasValidHighlightedTGID,
	} = props;

	const { ratingsInfo } = collectionsInfo;

	const firstContainerRef = useRef<HTMLDivElement | null>(null);
	const secondContainerRef = useRef<HTMLDivElement | null>(null);

	const isFirstContainerVisible = useOnScreen({
		ref: firstContainerRef,
		disconnectAfterOneIntersection: true,
	});

	const { productIds = [], totalItems } = getFilteredProductIdsByTTD(props);

	const shouldShowFullWidthCards = canShowFullWidthCards(
		hasValidHighlightedTGID,
		totalItems,
	);

	const FULL_WIDTH_SLICE_LENGTH = productIds.length > 3 ? 2 : 3;
	const GRID_SLICE_LENGTH = productIds.length <= 7 ? 7 : 6;

	const firstFullWidthBatch = useMemo(
		() => productIds.slice(0, FULL_WIDTH_SLICE_LENGTH),
		[productIds, FULL_WIDTH_SLICE_LENGTH],
	);
	const secondFullWidthBatch = useMemo(
		() => productIds.slice(FULL_WIDTH_SLICE_LENGTH),
		[productIds, FULL_WIDTH_SLICE_LENGTH],
	);
	const firstGridBatch = useMemo(
		() => productIds.slice(0, GRID_SLICE_LENGTH),
		[productIds, GRID_SLICE_LENGTH],
	);
	const secondGridBatch = useMemo(
		() => productIds.slice(GRID_SLICE_LENGTH),
		[productIds, GRID_SLICE_LENGTH],
	);

	const WhyWithHOSection = useMemo(
		() => <WhyDayTripsWithHoSection isDesktop={true} />,
		[],
	);

	useEffect(() => {
		if (!isFirstContainerVisible) return;

		trackEvent({
			eventName: ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
			[ANALYTICS_PROPERTIES.SECTION]: COLLECTION_PAGE.CURATED_EXPERIENCES,
			[ANALYTICS_PROPERTIES.LAYOUT_STYLE]:
				totalItems <= MAX_FULL_WIDTH_PRODUCT_CARDS
					? LAYOUT_STYLE.FULL_WIDTH
					: LAYOUT_STYLE.GRID,
		});
	}, [isFirstContainerVisible, totalItems]);

	const handleIntersection = useCallback(
		(entries: IntersectionObserverEntry[]) => {
			entries.forEach(entry => {
				if (entry.intersectionRatio >= 0.2) {
					setShowFloatingActionButton(false);
				} else if (
					entry.intersectionRatio < 0.2 &&
					window.scrollY > (entry.target as HTMLElement).offsetTop
				) {
					setShowFloatingActionButton(true);
				}
			});
		},
		[setShowFloatingActionButton],
	);
	useEffect(() => {
		const observer = new IntersectionObserver(handleIntersection, {
			threshold: [0, 0.2], // Observe at 0% and 20% visibility
		});

		if (secondContainerRef.current) {
			observer.observe(secondContainerRef.current);
		} else if (firstContainerRef.current) {
			observer.observe(firstContainerRef.current);
		}

		return () => {
			observer.disconnect();
		};
	}, [handleIntersection]);

	const styles = experiencesSectionStylesRecipe();

	return (
		<section
			data-qa-marker='qaid-experiences-section'
			className={styles.root}
		>
			<Conditional if={shouldShowFullWidthCards}>
				<div
					ref={firstContainerRef}
					className={cx(
						styles.fullWidthProductCardsContainer,
						styles.firstContainer,
					)}
				>
					{firstFullWidthBatch.map(
						(productId: number, index: number) => (
							<FullWidthProductCard
								key={productId}
								id={productId}
								productCardPosition={index + 1}
								showMetaLabel={false}
								overrideDescriptors={true}
								lineClampDefault={6}
								pageType={PAGE_TYPE.DAY_TRIPS_COLLECTION}
								collectionsInfo={collectionsInfo}
								userPickPinnedCard={
									hasValidHighlightedTGID &&
									productId === highlightTGID
								}
								disableRatingsLabel={!ratingsInfo.showLabel}
							/>
						),
					)}
				</div>
				{WhyWithHOSection}
				<Conditional if={secondFullWidthBatch.length > 0}>
					<div
						ref={secondContainerRef}
						className={cx(
							styles.fullWidthProductCardsContainer,
							styles.secondContainer,
						)}
					>
						{secondFullWidthBatch.map(
							(productId: number, index: number) => (
								<FullWidthProductCard
									key={productId}
									id={productId}
									productCardPosition={
										FULL_WIDTH_SLICE_LENGTH + index + 1
									}
									showMetaLabel={false}
									overrideDescriptors={true}
									lineClampDefault={6}
									pageType={PAGE_TYPE.DAY_TRIPS_COLLECTION}
									collectionsInfo={collectionsInfo}
									userPickPinnedCard={
										hasValidHighlightedTGID &&
										productId === highlightTGID
									}
									disableRatingsLabel={!ratingsInfo.showLabel}
								/>
							),
						)}
					</div>
				</Conditional>
			</Conditional>

			<Conditional if={!shouldShowFullWidthCards}>
				<div
					ref={firstContainerRef}
					className={cx(
						styles.gridProductCardsContainer,
						styles.firstContainer,
					)}
				>
					<CardGrid
						cards={firstGridBatch.map(
							(productId: number, index: number) => ({
								id: productId,
								productCardPosition: index + 1,
								isDesktop: true,
								key: productId,
								showMetaLabel: false,
								overrideDescriptors: true,
								pageType: PAGE_TYPE.DAY_TRIPS_COLLECTION,
								disableRatingsLabel: !ratingsInfo.showLabel,
							}),
						)}
						columns={3}
						CardComponent={CollectionProductCard}
					/>
				</div>
				{WhyWithHOSection}

				<Conditional if={secondGridBatch.length > 0}>
					<div
						ref={secondContainerRef}
						className={cx(
							styles.gridProductCardsContainer,
							styles.secondContainer,
						)}
					>
						<CardGrid
							cards={secondGridBatch.map(
								(productId: number, index: number) => ({
									id: productId,
									productCardPosition:
										GRID_SLICE_LENGTH + index + 1,
									isDesktop: true,
									key: productId,
									showMetaLabel: false,
									overrideDescriptors: true,
									pageType: PAGE_TYPE.DAY_TRIPS_COLLECTION,
									disableRatingsLabel: !ratingsInfo.showLabel,
								}),
							)}
							columns={3}
							CardComponent={CollectionProductCard}
						/>
					</div>
				</Conditional>
			</Conditional>
		</section>
	);
};

const mapStateToProps = (
	state: object,
	ownProps: DayTripsCollectionPageOwnPropsType,
) => ({
	productListInfo: getProductListByCityCode(state, ownProps.cityCode),
});

export default connect(mapStateToProps)(ExperiencesSection);
