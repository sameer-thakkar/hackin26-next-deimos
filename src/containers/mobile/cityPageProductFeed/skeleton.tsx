import { SkeletonMiniProductCard } from 'Components/mobile/miniProductCard/skeleton';

import { StyledSkeletonFeedContainer } from './styles';

export const ProductFeedSkeleton = () => {
	return (
		<StyledSkeletonFeedContainer className='filter-skeleton__container'>
			<SkeletonMiniProductCard />
			<SkeletonMiniProductCard />
			<SkeletonMiniProductCard />
			<SkeletonMiniProductCard />
		</StyledSkeletonFeedContainer>
	);
};
