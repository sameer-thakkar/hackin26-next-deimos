import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';

import { strings } from '@headout/aqua';
// eslint-disable-next-line import/namespace
import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { illustrationStyle } from 'Containers/mobile/citiesFeedPage';
import TravelGuidesBlog from 'Containers/mobile/travelGuidesBlog';

import Conditional from 'Components/common/conditional';
import ReviewSection from 'Components/common/legacy/reviewSection';

import ButtonLoader from 'Assets/svg/buttonLoader';
import HeartEnvelope from 'Assets/svg/heartEnvelope';

import { trackEvent } from 'Utils/analytics';
import { debounce } from 'Utils/gen';
import { getUser } from 'Utils/stateUtils';

import { CITY_PAGE } from 'Constants/analytics';
import {
	CITY_BLOGS_DATA,
	TOFU_REVIEWS_SECTION_INDEX,
} from 'Constants/constants';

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
						/>
					</Conditional>
					<Conditional
						if={
							!filterApplied &&
							index === TOFU_REVIEWS_SECTION_INDEX
						}
					>
						<ReviewSection
							city={cityCode}
							customIllustration={
								<HeartEnvelope className={illustrationStyle} />
							}
							variant='dark'
							heading={strings.REVIEWS_SECTION.SECTION_HEADING}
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
						primaryText={strings.SEE_MORE}
						onClick={onSeeMoreClick}
					/>
				</div>
			</Conditional>
		</StyledContainer>
	);
};

export default InfiniteScrollProductFeed;
