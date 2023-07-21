import styled from 'styled-components';

import colors from 'Static/typography/colors';

export const ModalStoryContainer = styled.div`
	.modal-story-carousel {
		max-width: 79.2rem;
		margin: 2rem 0 3.2rem 0;
		width: 100%;
		position: relative;

		.modal-stoty-container {
			width: 43.8rem;
			height: 70rem;
		}

		.arrow-button-list {
			transform: none;
			width: 100%;
		}

		.prev-button-wrapper,
		.next-button-wrapper {
			top: 35rem;
			right: -5rem;
			padding: 10rem;
		}

		.prev-button-wrapper {
			left: -5rem;
		}
	}
`;

export const ModalContainer = styled.div`
	.story-modal-container {
		background: ${colors.BLACK};
		z-index: 200001;
		padding: 0;
		margin: 0;
	}

	.core-modal-content {
		background: none;
		min-width: auto;
		min-height: 70rem;
	}
`;
