/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

export const MainContainer = styled.div`
	display: flex;
	flex-direction: column;
	min-height: calc(100svh);
	position: relative;
`;

export const SearchContainer = styled.section<{
	$showLower: boolean;
}>`
	padding: 1.5rem;
	padding-top: ${({ $showLower }) => ($showLower ? '3.625rem' : '1.5rem')};
	transition: padding-top 0.3s cubic-bezier(0.4, 0, 0.6, 1);

	margin-bottom: 0.625rem;
`;
