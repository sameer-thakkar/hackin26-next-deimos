import styled from 'styled-components';

export const StoryCarouselContainer = styled.div`
	display: flex;
	align-items: center;
	position: relative;

	.prevScreen {
		position: fixed;
		top: 6rem;
		bottom: 0;
		width: 100%;
		z-index: 100;
	}

	.prevButton,
	.nextButton {
		position: fixed;
		top: 6rem;
		bottom: 0;
		width: 45.5%;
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
	background: rgba(255, 255, 255, 0.3);
	border-radius: 0.4rem;
	position: absolute;
	top: 2.4rem;
	right: 2.4rem;
	padding: 0.6rem;
	margin-top: 1.6rem;
`;

export const PrevScreen = styled.div`
	position: fixed;
	top: 6rem;
	bottom: 0;
	width: 100%;
	z-index: 100;
`;
