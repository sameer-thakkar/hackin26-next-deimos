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
	padding: 2.4rem;
	padding-top: ${({ $showLower }) => ($showLower ? '5.8rem' : '2.4rem')};
	transition: padding-top 0.3s cubic-bezier(0.4, 0, 0.6, 1);

	margin-bottom: 1rem;
`;
