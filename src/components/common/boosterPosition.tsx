import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

const PositionDiv = styled.div<{
	$isOnBanner: boolean;
}>`
	position: absolute;
	top: ${({ $isOnBanner }) => ($isOnBanner ? '1rem' : '0.5rem')};
	left: ${({ $isOnBanner }) => ($isOnBanner ? '1rem' : '0.5rem')};
	z-index: 10;

	@media (max-width: 768px) {
		left: ${({ $isOnBanner }) => ($isOnBanner ? '0.75rem' : '0.5rem')};
	}
`;

const BoosterPosition = ({ children, isOnBanner }: any) => (
	<PositionDiv $isOnBanner={isOnBanner}>{children}</PositionDiv>
);

export default BoosterPosition;
