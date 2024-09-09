/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

const SpaceBlock = styled.div<{ space: number }>`
	height: ${({ space }) => space}rem;
`;
export { SpaceBlock };
