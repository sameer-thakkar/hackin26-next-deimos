import {
	EOrientation,
	MiniProductCardLoader,
} from '@headout/espeon/components/MiniProductCard';

import { FilterSkeleton } from 'Components/common/multiSelectionFilter/skeleton';

import { skeletonContainerStyles } from './styles';

export const ProductFeedLoader = () => {
	return (
		<>
			<FilterSkeleton />
			<div className={skeletonContainerStyles}>
				{Array.from({ length: 4 }).map((_, index) => (
					<MiniProductCardLoader
						key={index}
						orientation={EOrientation.Horizontal}
					/>
				))}
			</div>
		</>
	);
};
