// eslint-disable-next-line no-restricted-imports
import styled, { css, keyframes } from 'styled-components';

export const StyledCityPageProductFeedWrapper = styled.div`
	margin-bottom: 42px;
`;

export const StyledSkeletonFeedContainer = styled.div`
	display: flex;
	flex-direction: column;

	gap: 1.5rem;
`;
const skeletonShine = keyframes`
		0% {
			background-position: -468px 0;
		}
		100% {
			background-position: 468px 0;
		}
`;
export const shimmerStyle = css`
	animation: ${skeletonShine} 1.8s linear infinite forwards;
	background: #f9f7f7;
	background: linear-gradient(to right, #e6e5e5 8%, #f9f7f7 38%, #e6e5e5 54%);
	background-size: 1000px 640px;
`;
