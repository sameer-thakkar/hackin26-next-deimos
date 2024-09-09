/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledContainer = styled.div`
	background-color: ${colors.GREY.FLOATING};
	margin-top: 4rem;
	@media (max-width: 768px) {
		margin-top: 1.5rem;
	}
	.section-container {
		padding-block-start: 30px;
		padding-block-end: 18px;
		max-width: 75rem;
		min-width: 62.5rem;
		margin: 0 auto;
		@media (max-width: 768px) {
			min-width: initial;
			width: 100%;
			padding-block-start: 30px;
			padding-block-end: 22px;
		}
		.section-header-container {
			margin-block-end: 24px;
			@media (max-width: 768px) {
				margin-block-end: 12px;
				margin-inline: 24px;
			}
			.feed-section-header-title {
				@media (max-width: 768px) {
					${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
				}
			}
		}
		.carousel-container {
			width: calc(100% + 24px);
			transform: translateX(-12px);
			div[data-index] .tips-card {
				margin-inline: 12px;
				margin-block-end: 12px;
			}
			@media (max-width: 768px) {
				width: 100%;
				transform: initial;
			}
		}
	}
`;

export const StyledMwebCarousel = styled.div`
	display: flex;
	overflow-x: auto;
	gap: 16px;
	padding-block: 8px;
	.tips-card:first-child {
		margin-inline-start: 24px;
	}
	.tips-card:last-child {
		margin-inline-end: 24px;
	}
	&::-webkit-scrollbar {
		display: none;
	}
`;

export const StyledCardGrid = styled.div`
	display: grid;
	grid-template-columns: repeat(3, minmax(24rem, 1fr));
	gap: 1.5rem;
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
				max-height: 70vh;
				overflow-y: auto;
				.modal-header {
					padding: 1.5rem 1.5rem 1rem 1.5rem;

					display: flex;
					justify-content: space-between;
					align-items: stretch;
					.rank-container {
						display: flex;
						flex-direction: row;
						align-items: center;
						gap: 4px;
					}
					h3 {
						color: ${colors.PURPS};
						font-family: ${fonts.HALYARD.DISPLAY};
						font-size: 20px;
						font-weight: 500;
						letter-spacing: 1.77px;
						text-align: left;
					}
				}
				.modal-body {
					padding: 0rem 1.5rem 1.5rem 1.5rem;
					p.description {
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
		.rank-container {
			display: flex;
			flex-direction: row;
			align-items: center;
			gap: 4px;
		}
		h3 {
			font-family: ${fonts.HALYARD.DISPLAY};
			font-size: 20px;
			font-weight: 500;
			letter-spacing: 1.77px;
			text-align: left;

			color: ${colors.PURPS};
		}
	}

	.popup-body {
		padding: 0 1.5rem 2rem;
		max-height: 60vh;
		overflow-y: auto;
		p {
			font-size: 0.9375rem !important;
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
			color: ${colors.GREY_DS.G2};
			background-color: ${colors.WHITE} !important;
		}
	}
`;
