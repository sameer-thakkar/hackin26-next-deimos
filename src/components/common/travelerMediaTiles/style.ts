import styled, { css, keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledContainer = styled.div`
	margin-top: 2.4rem;
	max-width: 82.7rem;
	width: 100%;
	padding-bottom: 2.4rem;
	border-bottom: 1px dashed ${colors.GREY.E2};

	.traveler-media-carousel-container {
		transform: translateX(-1.2rem);
	}

	@media (max-width: 768px) {
		max-width: 34.2rem;
	}
`;

export const StyledHeadingWrapper = styled.div`
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	width: 100%;

	@media only screen and (min-width: 768px), print {
		.navigation-buttons-container {
			margin-right: 1.2rem;
		}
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

const shimmer = keyframes`
  from {
    transform: rotate(15deg) translate(-90%, -50%)
  }
  to {
    transform: rotate(15deg) translate(10%, -50%)
  }
`;

const shimmerStyle = css`
	&:after {
		content: '';
		height: 260%;
		width: 210%;
		z-index: 1;
		position: absolute;
		border-radius: 6px;
		background: linear-gradient(
			90deg,
			rgba(226, 226, 226, 0) 0%,
			rgba(226, 226, 226, 0.6) 50.37%,
			rgba(226, 226, 226, 0) 100%
		);
		transform: rotate(15deg) translate(-50%, -50%);
		animation: ${shimmer} 1.5s ease-in-out infinite alternate;
	}
`;

export const StyledImage = styled.div<{
	$height: number;
	$width: number;
	$showShimmer?: boolean;
}>`
	border-radius: 6px;
	width: auto;
	height: ${({ $height }) => $height / 10}rem;
	width: ${({ $width }) => $width / 10}rem;
	cursor: pointer;
	position: relative;
	overflow: hidden;
	margin: 0.2rem 1.2rem 0.2rem 0;

	${({ $showShimmer }) => $showShimmer && shimmerStyle}
	img {
		height: 100%;
		width: 100%;
		border-radius: 6px;
		opacity: ${({ $showShimmer }) => ($showShimmer ? 0 : 1)};
		transition: all 0.3s;
	}

	@media (max-width: 768px) {
		margin: 0;
		min-height: ${({ $height }) => $height / 10}rem;
		min-width: ${({ $width }) => $width / 10}rem;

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
