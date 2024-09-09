/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledContainer = styled.div`
	.container {
		@media (max-width: 768px) {
			padding-inline: 1.5rem;
		}
		.feed-section-header-title {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
			@media (min-width: 768px) {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
			}
		}
	}
	.carousel-container {
		margin-block-start: 0.375rem;
		@media (min-width: 768px) {
			margin-block-start: 1.5rem;
		}
	}
`;
export const StyledCardGrid = styled.div`
	display: grid;
	grid-template-columns: repeat(3, minmax(24rem, 1fr));
	gap: 1.5rem;
	margin-inline-start: -0.75rem;
`;

export const StyledMwebCarousel = styled.div`
	display: flex;
	flex-direction: row;
	align-items: center;
	overflow: scroll;
	scroll-snap-type: x mandatory;
	scroll-behavior: smooth;
	padding: 0.625rem 0;
	height: 23.125rem;
	&::-webkit-scrollbar {
		display: none;
	}
	.dummy {
		display: block;
		min-width: 12.5rem;
		height: 18.75rem;
	}

	.carousel-card {
		scroll-snap-align: start;
		scroll-margin-left: 0.75rem;

		@media (max-width: 768px) {
			scroll-margin-left: 1.5rem;
		}
		&:first-child {
			margin-inline-start: 1.5rem;
		}
	}
`;

export const ModalWrapper = styled.div`
	.core-modal-container {
		background: rgba(0, 0, 0, 0.4);

		.core-modal-content {
			min-width: auto;
			min-height: auto;
			border-radius: 0.5rem;

			.description-modal {
				width: 36.75rem;
				min-height: 14.75rem;
				max-height: 70vh;
				overflow-y: auto;
				.modal-header {
					padding: 1.5rem 1.5rem 0rem 1.5rem;

					display: flex;
					justify-content: space-between;
					align-items: flex-start;

					h3 {
						margin-bottom: 1rem;
						${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
						color: ${colors.GREY_DS.G2};
					}
				}
				.modal-body {
					padding: 0rem 2.75rem 1.75rem 1.5rem;
					p,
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
		padding: 1.5rem 1.5rem 0.75rem 1.5rem;
		display: flex;
		justify-content: space-between;
		align-items: flex-start;

		h3 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			color: ${colors.GREY_DS.G2};
		}
	}

	.popup-body {
		padding: 0 1.5rem 2rem;
		max-height: 60vh;
		overflow-y: auto;
		p,
		p * {
			font-size: 0.9375rem !important;
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
			color: ${colors.GREY_DS.G2};
			background-color: ${colors.WHITE} !important;
		}
	}
`;
