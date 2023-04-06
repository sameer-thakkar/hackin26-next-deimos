import React from 'react';
import styled from 'styled-components';

const PositionDiv = styled.div<{
	$isOnBanner: boolean;
}>`
	position: absolute;
	top: ${({ $isOnBanner }) => ($isOnBanner ? '1.6rem' : '0.8rem')};
	left: ${({ $isOnBanner }) => ($isOnBanner ? '1.6rem' : '0.8rem')};
	z-index: 10;

	@media (max-width: 768px) {
		left: ${({ $isOnBanner }) => ($isOnBanner ? '1.2rem' : '0.8rem')};
	}
`;

const BoosterPosition = ({ children, isOnBanner }: any) => (
	<PositionDiv $isOnBanner={isOnBanner}>{children}</PositionDiv>
);

export default BoosterPosition;
