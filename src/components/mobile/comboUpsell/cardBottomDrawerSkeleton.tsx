import { CustomizableContainer, SkeletonBox, SkeletonWrapper } from './styles';

const BottomDrawerSkeleton = () => (
	<SkeletonWrapper>
		<CustomizableContainer $marginTop={2.0} $marginBottom={1.2}>
			<SkeletonBox $height={4.0} $margin='0rem 1.2rem' />
		</CustomizableContainer>
		<CustomizableContainer $marginBottom={1.2}>
			<SkeletonBox
				$height={4.0}
				$gradientPresent={true}
				$margin='0rem 1.2rem'
			/>
		</CustomizableContainer>
		<CustomizableContainer $marginBottom={1.2}>
			<SkeletonBox $height={4} $margin='0rem 1.2rem' />
		</CustomizableContainer>
	</SkeletonWrapper>
);

export default BottomDrawerSkeleton;
