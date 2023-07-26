import {
	CustomizableContainer,
	SkeletonBox,
	SkeletonImage,
	SkeletonWrapper,
} from './styles';

const ProductDrawerSkeleton = () => (
	<SkeletonWrapper>
		<SkeletonImage $gradientPresent={true} />
		<CustomizableContainer $marginTop={2.5}>
			<SkeletonBox $height={5.5} />
		</CustomizableContainer>
		<CustomizableContainer $display='flex'>
			<CustomizableContainer $flex={1}>
				<SkeletonBox
					$width={11.1}
					$height={4.2}
					$margin={'1.6rem 0 0 0'}
				/>
			</CustomizableContainer>
			<SkeletonBox $width={8.7} $height={2.3} $margin={'3.5rem 0 0 0'} />
		</CustomizableContainer>
		<CustomizableContainer $marginTop={3.2}>
			<SkeletonBox $width={15.9} $height={2.3} />
			<SkeletonBox $width={19.9} $height={2.3} $margin={'0.8rem 0 0 0'} />
			<SkeletonBox $width={19.9} $height={2.3} $margin={'0.8rem 0 0 0'} />
			<CustomizableContainer $marginTop={1.5}>
				<SkeletonBox $height={0.2} />
			</CustomizableContainer>
			<CustomizableContainer $marginTop={1.5}>
				<SkeletonBox $height={17.3} />
			</CustomizableContainer>
		</CustomizableContainer>
	</SkeletonWrapper>
);

export default ProductDrawerSkeleton;
