import {
	CustomizableContainer,
	SkeletonBottomBar,
	SkeletonBox,
	SkeletonImage,
	SkeletonWrapper,
} from './styles';

const ComboScreenLoadingSkeleton = () => (
	<SkeletonWrapper $isMarginRequired={true}>
		<CustomizableContainer
			$display='flex'
			$marginTop={2.4}
			$justiftContent={'space-between'}
		>
			<SkeletonBox $width={21.3} $height={5.4} />
			<SkeletonBox $width={9.8} $height={5.4} />
		</CustomizableContainer>
		<CustomizableContainer $marginTop={2}>
			<SkeletonBox $height={4.2} />
		</CustomizableContainer>
		<CustomizableContainer $marginTop={2}>
			<SkeletonImage />
		</CustomizableContainer>
		<CustomizableContainer $marginTop={2.4}>
			<SkeletonImage $gradientPresent={true} />
		</CustomizableContainer>
		<CustomizableContainer $marginTop={2.4}>
			<SkeletonImage />
		</CustomizableContainer>
		<CustomizableContainer $marginTop={2.4}>
			<SkeletonImage />
		</CustomizableContainer>
		<SkeletonBottomBar>
			<SkeletonBox $width={100} $height={4.4} />
		</SkeletonBottomBar>
	</SkeletonWrapper>
);

export default ComboScreenLoadingSkeleton;
