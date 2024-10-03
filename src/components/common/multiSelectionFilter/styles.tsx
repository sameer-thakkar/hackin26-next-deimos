// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import { shimmerStyle } from 'Containers/mobile/cityPageProductFeed/styles';

export const StyledSkeletonTabContainer = styled.div`
	display: flex;
	flex-direction: row;
	gap: 10px;
	padding-top: 1rem;
	padding-left: 1rem;
	margin-bottom: 24px;
`;
export const StyledSkeletonTab = styled.div<{ width: number }>`
	width: ${props => props.width}px;
	height: 32px;
	border-radius: 100px;
	${shimmerStyle}
`;
