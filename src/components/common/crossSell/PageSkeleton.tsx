import React from 'react';

import { BannerContainer } from 'Components/common/crossSell/heroBanner/styles';
import { RecommendationsPageHeader } from 'Components/common/crossSell/pageHeader/CrossSellHeader';
import {
	LoaderWrapper,
	LoadingCard,
	LoadingContainer,
	LoadingContent,
} from 'Components/common/crossSell/productCard/styles';
import {
	Shimmer,
	ShimmerWrapper,
} from 'Components/mobile/experimentalSelectScreen/variants/variantCard/components/loader';

interface IRecommendationsLoader {
	isAddOnFlow: boolean;
}

export const RecommendationsLoader: React.FC<
	IRecommendationsLoader
> = props => {
	const { isAddOnFlow } = props;

	if (isAddOnFlow) {
		return (
			<>
				<RecommendationsPageHeader showAddOnHeader />
				<LoaderWrapper>
					<BannerContainer
						$useWhiteBackground
						$marginBottom='0px'
						$paddingTop='55px'
					>
						<LoadingCard
							$padding='20px 16px 6px 16px'
							$backgroundColor='transparent'
						>
							<LoadingContainer
								$height='28px'
								$width='100%'
								$borderRadius='8px'
							/>
							<LoadingContainer
								$height='28px'
								$width='223px'
								$borderRadius='8px'
								$marginTop='4px'
							/>
						</LoadingCard>
					</BannerContainer>
					{Array(4)
						.fill(1)
						.map((_, idx) => (
							<LoadingCard key={idx} $padding='10px 16px'>
								<LoadingContent>
									<LoadingContainer
										$height='142px'
										$width='100%'
										$borderRadius='12px'
									/>
								</LoadingContent>
							</LoadingCard>
						))}
					<ShimmerWrapper>
						<Shimmer />
					</ShimmerWrapper>
				</LoaderWrapper>
			</>
		);
	}

	return (
		<>
			<RecommendationsPageHeader showAddOnHeader={false} />
			<LoaderWrapper>
				<BannerContainer $marginBottom='14px'>
					<LoadingCard
						$padding='10px 16px'
						$backgroundColor='transparent'
					>
						<LoadingContent $gap='0' $centerAlign>
							<LoadingContainer
								$height='51px'
								$width='205px'
								$borderRadius='10px'
								$marginTop='6px'
								$border='1px solid #fff'
							/>
							<LoadingContainer
								$height='13px'
								$width='163px'
								$borderRadius='8px'
								$marginTop='6px'
							/>
							<LoadingContainer
								$height='13px'
								$width='101px'
								$borderRadius='10px'
								$marginTop='6px'
							/>
						</LoadingContent>
					</LoadingCard>
				</BannerContainer>
				{Array(5)
					.fill(1)
					.map((_, idx) => (
						<LoadingCard key={idx} $padding='10px 16px'>
							<LoadingContent>
								<LoadingContainer
									$height='185px'
									$width='100%'
									$borderRadius='12px'
								/>
							</LoadingContent>
						</LoadingCard>
					))}
				<ShimmerWrapper>
					<Shimmer />
				</ShimmerWrapper>
			</LoaderWrapper>
		</>
	);
};
