import React from 'react';
import styled from 'styled-components';

const PositionDiv = styled.div`
	position: absolute;
	top: 0.8rem;
	left: 0.8rem;
	z-index: 10;
`;

const BoosterPosition = ({ children }: { children: React.ReactChild }) => (
	<PositionDiv>{children}</PositionDiv>
);

export default BoosterPosition;
