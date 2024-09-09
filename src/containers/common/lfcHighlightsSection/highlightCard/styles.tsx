/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledHighlightContentBody = styled.div`
	.card-content-heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
	}
`;

export const StyledHighlightMwebCard = styled.div`
	color: ${colors.GREY_DS.G2};
	border: 1px solid ${colors.GREY_DS.G7};
	border-radius: 12px;
	background-color: ${colors.WHITE};
	position: relative;
	overflow: hidden;
	min-width: 16.875rem;
	height: 18.75rem;
	margin-inline: 0.5rem;
	transition: height 0.3s ease-out;

	.description-container {
		max-height: 0;
		overflow: hidden;
		opacity: 0;
		transition: max-height 450ms cubic-bezier(0.7, 0, 0.3, 1),
			opacity 500ms cubic-bezier(0.7, 0, 0.3, 1);
	}
	.card-body {
		position: relative;
		overflow: hidden;
		border-radius: 0.75rem;
		clip-path: view-box;
		height: 100%;
		width: 100%;
		display: flex;
		flex-direction: column;
		z-index: 2;
		justify-content: flex-end;
		.card-image-container {
			height: 100%;
			width: 100%;
			z-index: 1;
			position: absolute;
			left: 0;
			top: 0;
			img {
				height: 100% !important;
				width: 100%;
				object-fit: cover;
			}
			&::before {
				content: '';
				position: absolute;
				top: 0;
				left: 0;
				width: 100%;
				height: 100%;
				opacity: 1;
				z-index: 2;

				background-image: linear-gradient(
					183deg,
					rgba(0, 0, 0, 0) 72.53%,
					#000 88.07%
				);

				transition: opacity 500ms cubic-bezier(0.48, 0, 0.58, 1);
			}
			&::after {
				content: '';
				position: absolute;
				top: 0;
				left: 0;
				width: 100%;
				height: 100%;
				opacity: 0;
				z-index: 1;

				background-image: linear-gradient(
					193deg,
					rgba(0, 0, 0, 0) 13.19%,
					#000 64.78%
				);

				transition: opacity 500ms cubic-bezier(0.48, 0, 0.58, 1);
			}
		}

		.card-content {
			padding: 1.25rem 1rem 1rem;
			display: flex;
			flex-direction: column;
			z-index: 3;
			padding: 1rem;
			justify-content: flex-end;

			.card-content-heading {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
				color: ${colors.WHITE};
			}
			.description-container {
				.description {
					margin-top: 0.25rem;
				}
				.description * {
					color: ${colors.GREY_DS.G6};
					${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
				}
			}
		}
	}
	&.on-screen {
		height: 21.875rem;

		.description-container {
			opacity: 1;
			max-height: 12.5rem;
		}
		.card-image-container {
			&::before {
				opacity: 0;
			}
			&::after {
				opacity: 1;
			}
		}
	}

	.see-more-container {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0rem;
		padding: 1.875rem 1rem 1rem;
		width: 100%;
		background-image: linear-gradient(
			${colors.TRANSPARENT} 0%,
			${colors.BLACK} 40%
		);
		.content-fade {
			position: absolute;
			top: -4.875rem;
			left: 0;
			height: 5rem;
			width: 100%;
		}
		.see-more-btn {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
			color: ${colors.WHITE};
			display: flex;
			cursor: pointer;
			align-items: center;
			svg {
				margin: 0.125rem 0 0 0.25rem;
			}
		}
	}
`;

export const DrawerWrapper = styled.div`
	display: flex;
	flex-direction: column;

	.popup-header {
		padding: 1.5rem 1.5rem 0.75rem 1.5rem;
		display: flex;
		justify-content: space-between;
		align-items: flex-start;

		h3.highlight-header {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};

			color: ${colors.GREY_DS.G2};
		}
	}

	.popup-body {
		padding: 0 1.5rem 2rem;
		max-height: 80vh;
		overflow-y: auto;

		p * {
			font-size: 0.9375rem !important;
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
			color: ${colors.GREY_DS.G2};
		}
	}
`;
