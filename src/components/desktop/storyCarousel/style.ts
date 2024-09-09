/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import colors from 'Static/typography/colors';

export const StoryCarouselContainer = styled.div`
	display: flex;
	align-items: center;
	position: relative;

	.prevButton,
	.nextButton {
		background: ${colors.WHITE};
		padding: 0.625rem;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: 50%;
		margin-right: 0.75rem;
	}

	.nextButton {
		margin-right: 0;
		margin-left: 0.75rem;
	}
`;

export const CloseButton = styled.button`
	position: fixed;
	top: 2.625rem;
	right: 2.625rem;
	background: rgba(255, 255, 255, 0.3);
	padding: 0.375rem;
	border-radius: 0.375rem;
	cursor: pointer;
`;

const buttonStyle = css`
	background: ${colors.WHITE};
	padding: 0.625rem;
	width: 2.25rem;
	height: 2.25rem;
	border-radius: 50%;
	position: fixed;
	z-index: 1;
	cursor: pointer;

	@media (max-width: 768px) {
		background: none;
		top: 3.75rem;
		bottom: 0;
		width: 45.5%;
		height: 80%;
		overflow: hidden;
		z-index: 100;
		padding: 0;
	}
`;

export const PrevButton = styled.button<{ isHidden?: boolean }>`
	${buttonStyle}
	left: calc(50vw - 16.5625rem);
	visibility: ${({ isHidden }) => (isHidden ? 'hidden' : 'visible')};

	@media (max-width: 768px) {
		left: 0;
	}
`;

export const NextButton = styled.button<{ isHidden?: boolean }>`
	${buttonStyle}
	display: inline;
	visibility: ${({ isHidden }) => (isHidden ? 'hidden' : 'visible')};
	right: calc(50vw - 16.5625rem);

	@media (max-width: 768px) {
		right: 0;
	}
`;
