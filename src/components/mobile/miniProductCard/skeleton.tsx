import {
	StyledSkeletonContentContainer,
	StyledSkeletonProductCardContainer,
	StyledSkeletonProductCardImage,
	StyledSkeletonProductCardPrice,
	StyledSkeletonProductCardRating,
	StyledSkeletonProductCardTitle,
} from './styles';

export const SkeletonMiniProductCard = () => {
	return (
		<StyledSkeletonProductCardContainer>
			<StyledSkeletonProductCardImage />
			<StyledSkeletonContentContainer>
				<div className='gap-2'>
					<StyledSkeletonProductCardRating />
					<StyledSkeletonProductCardTitle />
					<StyledSkeletonProductCardTitle />
					<StyledSkeletonProductCardTitle />
				</div>
				<div className='gap-2'>
					<StyledSkeletonProductCardPrice width={59} height={12} />
					<StyledSkeletonProductCardPrice width={71} height={16} />
				</div>
			</StyledSkeletonContentContainer>
		</StyledSkeletonProductCardContainer>
	);
};
