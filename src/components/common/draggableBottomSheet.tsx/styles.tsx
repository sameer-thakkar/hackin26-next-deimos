import styled from 'styled-components';

import colors from 'Static/typography/colors';

export const Overlay = styled.div<{
	$isDragging: boolean;
	$overlayOpacity: number;
}>`
	.backdrop {
		position: fixed;
		top: 0;
		left: 0;
		height: 100vh;
		width: 100vw;
		background: rgba(17, 17, 17, 0.35);
		opacity: ${({ $overlayOpacity }) => $overlayOpacity};
		transition: all 300ms cubic-bezier(0, 0, 0.3, 1);
	}
	.sheet-content {
		z-index: 0;
	}
	position: fixed;
	left: 0;
	height: 100dvh;
	width: 100%;
	z-index: 105;
`;

export const Sheet = styled.div<{ $sheetHeight: string; $translateY: number }>`
	position: fixed;
	top: auto;
	left: 0;
	right: 0;
	bottom: 0;
	transform: translateY(${({ $translateY }) => $translateY}px);
	transition: transform 350ms cubic-bezier(0, 0, 0.3, 1);
	max-height: ${({ $sheetHeight }) => $sheetHeight};
	height: ${({ $sheetHeight }) => $sheetHeight};
	background-color: ${colors.WHITE};
	box-shadow: 0 -0.125rem 0.625rem rgba(0, 0, 0, 0.1);
	border-radius: 16px 16px 0 0;
	overflow: hidden;
`;
