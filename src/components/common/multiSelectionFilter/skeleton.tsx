import { StyledSkeletonTab, StyledSkeletonTabContainer } from './styles';

export const FilterSkeleton = () => {
	return (
		<StyledSkeletonTabContainer className='filter-skeleton__container'>
			<StyledSkeletonTab width={102} />
			<StyledSkeletonTab width={96} />
			<StyledSkeletonTab width={78} />
			<StyledSkeletonTab width={54} />
		</StyledSkeletonTabContainer>
	);
};
