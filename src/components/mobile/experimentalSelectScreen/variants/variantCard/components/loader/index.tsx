/* eslint-disable-next-line no-restricted-imports */
import styled, { keyframes } from 'styled-components';

export const Loader = () => {
	return (
		<LoadingCard>
			<LoadingContent>
				<LoadingTitle>
					<LoadingHead />
				</LoadingTitle>

				<div className='flex'>
					<div>
						<LoadingLine $height='16px' $width='40%' />
						<LoadingLine $height='24px' $width='50%' />
					</div>

					<LoadingLine $height='38px' $width='40%' />
				</div>
			</LoadingContent>
			<LoadingAccordion>
				<LoadingLine $showGradient $height='16px' $width='100%' />
			</LoadingAccordion>

			<ShimmerWrapper>
				<Shimmer />
			</ShimmerWrapper>
		</LoadingCard>
	);
};

export const shimmerAnimation = keyframes`
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
`;

// Styled card container
export const LoadingCard = styled.div`
	width: 100%;
	max-width: 800px; /* Adjust width as needed */
	background-color: #fff;
	border-radius: 12px;
	overflow: hidden;
	position: relative;
	border: 1px solid #e2e2e2;
	border-width: 1px 1px 3px 1px;

	.flex {
		justify-content: space-between;
		align-items: flex-end;
		& > div:first-child {
			width: 100%;
		}
	}
`;

// Styled content
export const LoadingContent = styled.div`
	padding: 12px;
`;

export const LoadingAccordion = styled.div`
	padding: 12px;
	background: #f8f8f880;
	border-top: 1px solid #f0f0f0;
`;

export const LoadingTitle = styled.div`
	display: flex;
	gap: 12px;
	width: 100%;
	margin-bottom: 16px;
`;

// Styled lines within the content
export const LoadingLine = styled.div<{
	$width: string;
	$height: string;
	$showGradient?: boolean;
}>`
	height: ${props => props.$height};
	background: ${props =>
		props.$showGradient
			? 'linear-gradient(274.75deg, #ffffff 0%, #f0f0f0 100%)'
			: '#eee'};
	margin-bottom: 5px;
	border-radius: 4px;
	width: ${props => props.$width};
`;

export const LoadingHead = styled.div`
	height: 40px;
	background-color: #eee;
	border-radius: 8px;
	width: 100%;
`;

// Styled shimmer wrapper
export const ShimmerWrapper = styled.div`
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	overflow: hidden;
`;

// Styled shimmer animation
export const Shimmer = styled.div`
	width: 100%;
	height: 100%;
	animation: ${shimmerAnimation} 2s infinite;
	background: linear-gradient(
		to right,
		rgba(255, 255, 255, 0) 0%,
		rgba(255, 255, 255, 0.8) 50%,
		rgba(255, 255, 255, 0) 100%
	);
	transform: skewX(-20deg);
	transform-origin: bottom left;
`;
