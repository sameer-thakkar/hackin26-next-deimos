import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledContainer = styled.div`
	margin-top: 2.4rem;
	max-width: 82.7rem;
	width: 100%;
	padding-bottom: 2.4rem;
	border-bottom: 1px dashed #e2e2e2;

	.traveler-media-carousel-container {
		transform: translateX(-1.2rem);
	}

	.traveler-media-carousel {
		transform: translateX(-2.4rem);

		.arrow-button-list {
			transform: translateX(1.2rem);
			width: 100%;
		}

		.arrow-button-wrapper {
			top: 12rem;
		}

		.prev-button-wrapper {
			left: 0.6rem;
		}

		.next-button-wrapper {
			right: -0.6rem;
		}
	}

	@media (max-width: 768px) {
		max-width: 34.2rem;
	}
`;

export const StyledHeading = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
	margin-bottom: 2.4rem;
	color: ${colors.GREY_DS.G2};

	@media (max-width: 768px) {
		margin-bottom: 1.6rem;
	}
`;

export const StyledImage = styled.div<{ $height: number; $width: number }>`
	border-radius: 6px;
	width: auto;
	height: ${({ $height }) => $height / 10}rem;
	width: ${({ $width }) => $width / 10}rem;
	cursor: pointer;

	margin: 0 1.2rem;

	img {
		height: 100%;
		width: 100%;
		border-radius: 6px;
	}

	@media (max-width: 768px) {
		margin: 0;
		height: ${({ $height }) => $height / 10}rem;
		width: ${({ $width }) => $width / 10}rem;

		img {
			min-height: ${({ $height }) => $height / 10}rem;
			min-width: ${({ $width }) => $width / 10}rem;
		}
	}
`;

export const MobileCarousel = styled.div`
	display: flex;
	flex-direction: row;
	gap: 1.6rem;
	padding: 0 2.4rem;
	margin-left: -2.4rem;
	overflow-x: scroll;
	overflow-y: hidden;
	width: 100vw;

	&::-webkit-scrollbar {
		display: none;
	}
`;

export const ModalStoryContainer = styled.div`
	.modal-story-carousel {
		max-width: 79.2rem;
		margin: 2rem 0 3.2rem 0;
		width: 100%;
		position: relative;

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

		&::-webkit-scrollbar {
			display: none;
		}
	}

	.core-modal-content {
		background: none;
		min-width: auto;
		min-height: 70rem;
		overflow: hidden;

		&::-webkit-scrollbar {
			display: none;
		}
	}
`;
