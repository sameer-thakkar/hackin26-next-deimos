import React, { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';

// eslint-disable-next-line import/namespace
import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { illustrationStyle } from 'Containers/mobile/citiesFeedPage';
import TravelGuidesBlog from 'Containers/mobile/travelGuidesBlog';

import Conditional from 'Components/common/conditional';
import ReviewSection from 'Components/common/reviewSection';

import ButtonLoader from 'Assets/svg/buttonLoader';
import HeartEnvelope from 'Assets/svg/heartEnvelope';

import { trackEvent } from 'Utils/analytics';
import { debounce } from 'Utils/gen';
import { getCurrentCity, getUser } from 'Utils/stateUtils';

import { CITY_PAGE } from 'Constants/analytics';
import { CITY_BLOGS_DATA } from 'Constants/constants';

import EmailSubscriptionBanner from '../emailSubscriptionBanner';

import { Loader, StyledContainer } from './styles';
import type { TProps } from './types';

const InfiniteScrollProductFeed = ({
	fetchMore,
	cardComponent: CardComponent,
	productCardsData = [],
	hasMore,
	loadMoreBtn,
	cityCode,
	filterApplied,
}: TProps) => {
	const feedBottomBarRef = useRef<HTMLDivElement | null>(null);
	const isUserLoggedIn = useSelector((state: any) => Boolean(getUser(state)));
	const { displayName: cityDisplayName } = useSelector(state =>
		getCurrentCity(state),
	);

	useEffect(() => {
		if (loadMoreBtn) return;
		if (!feedBottomBarRef?.current) return;

		const observer = new IntersectionObserver(entries => {
			if (entries[0].isIntersecting) {
				if (!hasMore) return;
				const debouncedFetchMore = debounce(() => {
					fetchMore({});
				}, 100);
				debouncedFetchMore();
			}
		});

		observer.observe(feedBottomBarRef.current);

		return () => {
			observer?.disconnect();
		};
	}, [fetchMore, hasMore, loadMoreBtn]);

	const onSeeMoreClick = () => {
		fetchMore({});
		trackEvent({
			eventName: 'City Page CTA Clicked',
			Section: CITY_PAGE.CITY_VERTICAL_PRODUCT_FEED,
			Label: 'See More',
			'CTA Type': 'See more',
		});
	};

	return (
		<StyledContainer className='product-feed'>
			{productCardsData?.map((product: any, index) => (
				<>
					<Conditional if={!filterApplied && index === 4}>
						<TravelGuidesBlog
							index={index}
							items={CITY_BLOGS_DATA[cityCode?.toUpperCase()]}
							cityDisplayName={cityDisplayName}
						/>
					</Conditional>
					<Conditional
						if={!isUserLoggedIn && !filterApplied && index === 8}
					>
						<EmailSubscriptionBanner index={index} />
					</Conditional>
					<Conditional
						if={
							!filterApplied &&
							(isUserLoggedIn ? index === 8 : index === 12) // If user is logged in, show review section at index 8, else show at index 12
						}
					>
						<ReviewSection
							city={cityCode}
							customIllustration={
								<HeartEnvelope className={illustrationStyle} />
							}
							variant='dark'
							heading='Guest reviews'
							index={index}
						/>
					</Conditional>
					<CardComponent
						key={product.id}
						index={index}
						parentIdenfitier={CITY_PAGE.CITY_VERTICAL_PRODUCT_FEED}
						{...product}
					/>
				</>
			))}
			<Conditional if={!loadMoreBtn}>
				<div id='bottom-bar' ref={feedBottomBarRef} />
				<Loader className={hasMore ? 'loader' : ''}>
					{hasMore && <ButtonLoader />}
				</Loader>
			</Conditional>

			<Conditional if={loadMoreBtn && hasMore}>
				<div className={css({ marginInline: '1rem' })}>
					<Button
						as={'button'}
						variant={'secondary'}
						size='medium'
						btnType='black'
						primaryText={'See more'}
						onClick={onSeeMoreClick}
					/>
				</div>
			</Conditional>
		</StyledContainer>
	);
};

export default InfiniteScrollProductFeed;
