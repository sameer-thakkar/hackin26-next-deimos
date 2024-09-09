/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

export const ButtonWrapper = styled.button<{
	padding?: string;
	border?: string;
	borderRadius?: string;
	backgroundColor?: string;
	color?: string;
	minWidth?: string;
	height?: string;
	isLoading: boolean;
}>`
	padding: ${({ padding }) => padding};
	border: ${({ border }) => border};
	border-radius: ${({ borderRadius }) => borderRadius};
	background-color: ${({ backgroundColor }) => backgroundColor};
	color: ${({ color }) => color};
	display: flex;
	justify-content: center;
	align-items: center;
	min-width: ${({ minWidth }) => minWidth};
	transition: width 0.2s ease-in;
	position: relative;
	height: ${({ height }) => height};
	cursor: pointer;
	font-family: inherit;

	.loading-dots {
		position: absolute;
		top: ${({ isLoading }) => (isLoading ? '50%' : '150%')};
		left: 50%;
		transform: translate(-50%, -50%);
		opacity: ${({ isLoading }) => (isLoading ? 1 : 0)};
		transition: top 0.5s ease-in-out, opacity 0.5s ease-in-out;
	}

	.text {
		position: absolute;
		top: ${({ isLoading }) => (isLoading ? '-50%' : '50%')};
		left: 50%;
		transform: translate(-50%, -50%);
		opacity: ${({ isLoading }) => (isLoading ? 0 : 1)};
		transition: top 0.5s ease-in-out, opacity 0.5s ease-in-out;
	}
`;
