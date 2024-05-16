import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledHighlightMwebCard = styled.div`
	color: ${colors.GREY_DS.G2};
	border: 1px solid ${colors.GREY_DS.G7};
	border-radius: 12px;
	background-color: ${colors.WHITE};
	position: relative;
	overflow: hidden;
	min-width: 27rem;
	height: 30rem;
	margin-inline: 0.8rem;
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
		border-radius: 1.2rem;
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
			padding: 2rem 1.6rem 1.6rem;
			display: flex;
			flex-direction: column;
			z-index: 3;
			padding: 1.6rem;
			justify-content: flex-end;

			.card-content-heading {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
				color: ${colors.WHITE};
			}
			.description-container {
				.description {
					margin-top: 0.4rem;
				}
				.description * {
					color: ${colors.GREY_DS.G6};
					${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
				}
			}
		}
	}
	&.on-screen {
		height: 35rem;

		.description-container {
			opacity: 1;
			max-height: 20rem;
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
		padding: 3rem 1.6rem 1.6rem;
		width: 100%;
		background-image: linear-gradient(
			${colors.TRANSPARENT} 0%,
			${colors.BLACK} 40%
		);
		.content-fade {
			position: absolute;
			top: -7.8rem;
			left: 0;
			height: 8rem;
			width: 100%;
		}
		.see-more-btn {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
			color: ${colors.WHITE};
			display: flex;
			cursor: pointer;
			align-items: center;
			svg {
				margin: 0.2rem 0 0 0.4rem;
			}
		}
	}
`;

export const DrawerWrapper = styled.div`
	display: flex;
	flex-direction: column;

	.popup-header {
		padding: 2.4rem 2.4rem 1.2rem 2.4rem;
		display: flex;
		justify-content: space-between;
		align-items: flex-start;

		h3.highlight-header {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};

			color: ${colors.GREY_DS.G2};
		}
	}

	.popup-body {
		padding: 0 2.4rem 3.2rem;
		max-height: 80vh;
		overflow-y: auto;

		p * {
			font-size: 1.5rem !important;
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
			color: ${colors.GREY_DS.G2};
		}
	}
`;
