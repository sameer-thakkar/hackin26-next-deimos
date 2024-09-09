/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

export const StoryCarouselContainer = styled.div`
	display: flex;
	align-items: center;
	position: relative;

	.prevScreen {
		position: fixed;
		top: 3.75rem;
		bottom: 0;
		width: 100%;
		z-index: 100;
	}

	.prevButton,
	.nextButton {
		position: fixed;
		top: 3.75rem;
		bottom: 0;
		width: 50%;
		overflow: hidden;
		z-index: 100;
	}

	.prevButton {
		left: 0;
	}

	.nextButton {
		right: 0;
	}
`;

export const CloseButton = styled.button`
	background: rgba(0, 0, 0, 0.4);
	border-radius: 0.25rem;
	position: absolute;
	top: 1.5rem;
	right: 1.5rem;
	padding: 0.375rem;
	margin-top: 1rem;
`;

export const PrevScreen = styled.div`
	position: fixed;
	top: 3.75rem;
	bottom: 0;
	width: 100%;
	z-index: 100;
`;
