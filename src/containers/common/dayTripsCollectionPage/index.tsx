import React, { useCallback, useEffect, useRef, useState } from 'react';
import { connect, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';

import { Button } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components';

import withCookies from 'HOC/withCookies';

import LazyComponent from 'Components/common/lazyComponent';

import { Chevron } from 'Assets/commonSvgs';

import { trackEvent, trackPageView } from 'Utils/analytics';
import { isValidTTDParams } from 'Utils/collectionsUtils';
import { mapStateToProps } from 'Utils/dayTripCollectionUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCollectionReviews,
	getGuestCount,
	getProductCard,
} from 'Utils/stateUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';
import {
	COLLECTION_TYPE,
	FALLBACK_GUEST_COUNT,
	PAGE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import { dayTripsCollectionPageRecipe } from './styles';
import type { TDayTripsCollectionPageProps } from './types';
import { getJumpLinkItems } from './utils';

const CollectionHeaderDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "CollectionHeaderDesktop" */ 'Components/desktop/collectionHeader'
		),
);

const CollectionHeaderMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "CollectionHeaderMobile" */ 'Components/mobile/collectionHeader'
		),
);

const ExperiencesSectionDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "ExperiencesSectionDesktop" */ './components/experiencesSectionDesktop'
		),
);

const ExperiencesSectionMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "ExperiencesSectionMobile" */ './components/experiencesSectionMobile'
		),
);

const NearByDestinationsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "NearByDestinationsSection" */ 'Components/common/nearByDestinationsSection'
		),
);

const ReviewSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "ReviewSection" */ 'Components/common/reviewSection'
		),
);

const DayTripsCollectionPage = (props: TDayTripsCollectionPageProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const [showFloatingActionButton, setShowFloatingActionButton] =
		useState(false);
	const experiencesSectionRef = useRef<HTMLDivElement>(null);
	const fabViewedEventTriggered = useRef(false);

	const {
		id: collectionId,
		cityCode,
		currentCityCode,
		query,
		helmetFunctions,
	} = props;

	const { product_id, utm_source, utm_medium } = query;

	let highlightTGID: number | null = null;

	if (isValidTTDParams(product_id, utm_source, utm_medium)) {
		highlightTGID = Number(product_id);
	}

	const hasValidHighlightedTGID = useSelector(
		state => !!getProductCard(state, highlightTGID),
	);

	const guestCount = useSelector(state => {
		return getGuestCount(state);
	});
	const totalServed =
		guestCount === FALLBACK_GUEST_COUNT
			? FALLBACK_GUEST_COUNT
			: Math.floor(guestCount / 1e6);

	const experiencesSectionProps = {
		...props,
		highlightTGID,
		hasValidHighlightedTGID,
		setShowFloatingActionButton,
	};

	useEffect(() => {
		trackPageView({
			pageType: PAGE_TYPE.COLLECTION,
			'Layout Type': COLLECTION_TYPE.DAY_TRIPS,
		});
	}, []);

	const hasReviews = useSelector(state => {
		let reviewData;
		if (collectionId) {
			reviewData = getCollectionReviews(state, collectionId);
		}
		return !!(reviewData?.total && reviewData?.total > 0);
	});

	const scrollToTop = useCallback(() => {
		if (experiencesSectionRef.current) {
			const scrollTopOffset = 80;
			const elementPosition =
				experiencesSectionRef.current.getBoundingClientRect().top +
				window.scrollY;
			const offsetPosition = elementPosition - scrollTopOffset;

			window.scrollTo({
				top: offsetPosition,
				behavior: 'smooth',
			});
		}
	}, [isDesktop]);

	useEffect(() => {
		if (showFloatingActionButton && !fabViewedEventTriggered.current) {
			fabViewedEventTriggered.current = true;
			trackEvent({
				eventName: ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
				[ANALYTICS_PROPERTIES.SECTION]:
					COLLECTION_PAGE.FLOATING_ACTION_BUTTON,
			});
		}
	}, [showFloatingActionButton, fabViewedEventTriggered, collectionId]);

	const styles = dayTripsCollectionPageRecipe({
		isDesktop,
		showFloatingActionButton,
	});

	return (
		<div className={styles.root}>
			<HelmetUtilities {...helmetFunctions} />
			<div className={styles.floatingActionButtonContainer}>
				<Button
					as='button'
					variant='primary'
					size={isDesktop ? 'medium' : 'small'}
					btnType='black'
					state='default'
					icon={
						<Chevron
							orientation='up'
							strokeColor='white'
							height={isDesktop ? '16' : '12'}
							width={isDesktop ? '16' : '12'}
						/>
					}
					iconPosition='trailing'
					onClick={event => {
						trackEvent({
							eventName:
								ANALYTICS_EVENTS.STICKY_ACTION_BUTTON_CLICKED,
						});
						event.stopPropagation();
						scrollToTop();
					}}
					primaryText={strings.CPEX_VIEW_ALL}
					className={styles.floatingActionButton}
				/>
			</div>

			<div className={styles.collectionPageContainer}>
				<Conditional if={isDesktop}>
					<CollectionHeaderDesktop
						{...props}
						hasReviews={hasReviews}
						items={getJumpLinkItems(
							hasReviews,
							isDesktop,
							totalServed,
						)}
					/>
					<div ref={experiencesSectionRef}>
						<ExperiencesSectionDesktop
							{...experiencesSectionProps}
						/>
					</div>
				</Conditional>

				<Conditional if={!isDesktop}>
					<CollectionHeaderMobile
						{...props}
						hasReviews={hasReviews}
						items={getJumpLinkItems(
							hasReviews,
							isDesktop,
							totalServed,
						)}
					/>
					<div ref={experiencesSectionRef}>
						<ExperiencesSectionMobile
							{...experiencesSectionProps}
						/>
					</div>
				</Conditional>

				<LazyComponent>
					<NearByDestinationsSection
						{...props}
						isDesktop={isDesktop}
						subCategoryId='1143'
					/>
				</LazyComponent>
			</div>

			<div id='reviews-section' className={styles.reviewSectionContainer}>
				<LazyComponent>
					<ReviewSection
						collection={collectionId}
						isDesktop={isDesktop}
						isDayTripsCollection={true}
						{...(cityCode !== currentCityCode && {
							city: currentCityCode as never,
						})}
					/>
				</LazyComponent>
			</div>
		</div>
	);
};

export default connect(mapStateToProps)(withCookies(DayTripsCollectionPage));
