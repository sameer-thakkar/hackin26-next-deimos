import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledContainer = styled.div`
	.container {
		@media (max-width: 768px) {
			padding-inline: 2.4rem;
		}
		.feed-section-header-title {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
			@media (min-width: 768px) {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
			}
		}
	}
	.carousel-container {
		margin-block-start: 0.6rem;
		@media (min-width: 768px) {
			margin-block-start: 2.4rem;
		}
	}
`;
export const StyledCardGrid = styled.div`
	display: grid;
	grid-template-columns: repeat(3, minmax(38.4rem, 1fr));
	gap: 2.4rem;
	margin-inline-start: -1.2rem;
`;

export const StyledMwebCarousel = styled.div`
	display: flex;
	flex-direction: row;
	align-items: center;
	overflow: scroll;
	scroll-snap-type: x mandatory;
	scroll-behavior: smooth;
	padding: 1rem 0;
	height: 37rem;
	&::-webkit-scrollbar {
		display: none;
	}
	.dummy {
		display: block;
		min-width: 20rem;
		height: 30rem;
	}

	.carousel-card {
		scroll-snap-align: start;
		scroll-margin-left: 1.2rem;

		@media (max-width: 768px) {
			scroll-margin-left: 2.4rem;
		}
		&:first-child {
			margin-inline-start: 2.4rem;
		}
	}
`;

export const ModalWrapper = styled.div`
	.core-modal-container {
		background: rgba(0, 0, 0, 0.4);

		.core-modal-content {
			min-width: auto;
			min-height: auto;
			border-radius: 0.8rem;

			.description-modal {
				width: 58.8rem;
				min-height: 23.6rem;
				max-height: 70vh;
				overflow-y: auto;
				.modal-header {
					padding: 2.4rem 2.4rem 0rem 2.4rem;

					display: flex;
					justify-content: space-between;
					align-items: flex-start;

					h3 {
						margin-bottom: 1.6rem;
						${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
						color: ${colors.GREY_DS.G2};
					}
				}
				.modal-body {
					padding: 0rem 4.4rem 2.8rem 2.4rem;
					p.description * {
						${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
						color: ${colors.GREY_DS.G2};
						background-color: ${colors.WHITE} !important;
					}
				}
			}
		}
	}
`;

export const StyledDrawerWrapper = styled.div`
	display: flex;
	flex-direction: column;

	.popup-header {
		padding: 2.4rem 2.4rem 1.2rem 2.4rem;
		display: flex;
		justify-content: space-between;
		align-items: flex-start;

		h3 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			color: ${colors.GREY_DS.G2};
		}
	}

	.popup-body {
		padding: 0 2.4rem 3.2rem;
		max-height: 60vh;
		overflow-y: auto;
		p * {
			font-size: 1.5rem !important;
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
			color: ${colors.GREY_DS.G2};
			background-color: ${colors.WHITE} !important;
		}
	}
`;
