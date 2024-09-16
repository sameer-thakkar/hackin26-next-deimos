import React, { useEffect, useRef } from 'react';

import ButtonLoader from 'Assets/svg/buttonLoader';

import { debounce } from 'Utils/gen';

import { Loader, StyledContainer } from './styles';
import { TProps } from './types';

const InfiniteScrollProductFeed = ({
	fetchMore,
	cardComponent: CardComponent,
	productCardsData = [],
	hasMore,
}: TProps) => {
	const feedBottomBarRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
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
	}, [fetchMore, hasMore]);

	return (
		<StyledContainer className='product-feed'>
			{productCardsData?.map((product: any, index) => (
				<CardComponent key={product.id} index={index} {...product} />
			))}
			<div id='bottom-bar' ref={feedBottomBarRef} />
			<Loader className={hasMore ? 'loader' : ''}>
				{hasMore && <ButtonLoader />}
			</Loader>
		</StyledContainer>
	);
};

export default InfiniteScrollProductFeed;
