import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';

import { Conditional } from '@headout/espeon/components/common/Conditional';
import { cx } from '@headout/pixie/css';

import type { TExperiencesSectionProps } from 'Containers/common/dayTripsCollectionPage/types';
import {
	canShowFullWidthCards,
	getFilteredProductIdsByTTD,
} from 'Containers/common/dayTripsCollectionPage/utils';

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

import { experiencesSectionStylesRecipe } from './styles';

const CollectionProductCard = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CollectionProductCard' */ 'Containers/mobile/collectionProductCard' // TODO: move this component to common instead of mobile
		),
);

const CollectionSwipeSheet = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CollectionSwipeSheet' */ 'Components/mobile/collectionSwipeSheet'
		),
);

const ExperiencesSection = (props: TExperiencesSectionProps) => {
	const {
		setShowFloatingActionButton,
		highlightTGID,
		hasValidHighlightedTGID,
		collectionsInfo,
	} = props;
	const { ratingsInfo } = collectionsInfo;
	const [highlightTourId, setHighlightTourId] = useState<number | null>(null);

	const firstContainerRef = useRef<HTMLDivElement | null>(null);
	const secondContainerRef = useRef<HTMLDivElement | null>(null);

	const isFirstContainerVisible = useOnScreen({
		ref: firstContainerRef,
		disconnectAfterOneIntersection: true,
	});

	const { productIds = [], totalItems } = getFilteredProductIdsByTTD(props);

	const fullWidthCardsEnabledInDesktop = canShowFullWidthCards(
		hasValidHighlightedTGID,
		totalItems,
	);

	const GRID_SLICE_LENGTH = productIds.length === 4 ? 4 : 3;

	const firstBatch = useMemo(
		() => productIds.slice(0, GRID_SLICE_LENGTH),
		[productIds, GRID_SLICE_LENGTH],
	);
	const secondBatch = useMemo(
		() => productIds.slice(GRID_SLICE_LENGTH),
		[productIds, GRID_SLICE_LENGTH],
	);

	useEffect(() => {
		if (!isFirstContainerVisible) return;

		trackEvent({
			eventName: ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
			[ANALYTICS_PROPERTIES.SECTION]: COLLECTION_PAGE.CURATED_EXPERIENCES,
			[ANALYTICS_PROPERTIES.LAYOUT_STYLE]: LAYOUT_STYLE.GRID,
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

	const handleProductCardInfoClick = (productId: number) => {
		setHighlightTourId(productId);
	};

	const styles = experiencesSectionStylesRecipe();

	return (
		<section className={styles.root}>
			<div
				ref={firstContainerRef}
				className={cx(
					styles.productCardsContainer,
					styles.firstContainer,
				)}
			>
				{firstBatch.map((productId: number, index: number) => (
					<CollectionProductCard
						key={productId}
						id={productId}
						productCardPosition={index + 1}
						showMetaLabel={false}
						isDesktop={false}
						overrideDescriptors={true}
						pageType={PAGE_TYPE.DAY_TRIPS_COLLECTION}
						userPickPinnedCard={
							hasValidHighlightedTGID &&
							productId === highlightTGID
						}
						onInfoClick={
							fullWidthCardsEnabledInDesktop
								? handleProductCardInfoClick
								: undefined
						}
						disableRatingsLabel={!ratingsInfo?.showLabel}
					/>
				))}
			</div>
			<WhyDayTripsWithHoSection isDesktop={false} />
			<Conditional if={secondBatch.length > 0}>
				<div
					ref={secondContainerRef}
					className={cx(
						styles.productCardsContainer,
						styles.secondContainer,
					)}
				>
					{secondBatch.map((productId: number, index: number) => (
						<CollectionProductCard
							key={productId}
							id={productId}
							productCardPosition={GRID_SLICE_LENGTH + index + 1}
							showMetaLabel={false}
							isDesktop={false}
							overrideDescriptors={true}
							pageType={PAGE_TYPE.DAY_TRIPS_COLLECTION}
							userPickPinnedCard={
								hasValidHighlightedTGID &&
								productId === highlightTGID
							}
							onInfoClick={
								fullWidthCardsEnabledInDesktop
									? handleProductCardInfoClick
									: undefined
							}
							disableRatingsLabel={!ratingsInfo?.showLabel}
						/>
					))}
				</div>
			</Conditional>

			<Conditional if={!!highlightTourId}>
				<CollectionSwipeSheet
					id={highlightTourId}
					onCloseSwipeSheet={() => setHighlightTourId(null)}
				/>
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
