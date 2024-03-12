import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledCollectionStackCard = styled.div<{
	$isInView?: boolean;
}>`
	display: flex;
	flex-direction: column;
	width: 27rem;
	flex-shrink: 0;
	position: relative;
	transition: transform 300ms cubic-bezier(0.7, 0, 0.3, 1);

	.stack {
		display: flex;
		flex-direction: column;
		width: 100%;
		position: absolute;
		left: 0;
		top: -1.4rem;
		transition: top 300ms cubic-bezier(0.7, 0, 0.3, 1);

		&-card-1 {
			height: 0.7rem;
			margin: 0 2.6rem -0.1rem;
			background: ${Colors.GREY.G8};
			border: 1px solid ${Colors.GREY.E2};
			border-top-left-radius: 0.375rem;
			border-top-right-radius: 0.375rem;
			transition: height 300ms cubic-bezier(0.7, 0, 0.3, 1);
		}

		&-card-2 {
			height: 0.9rem;
			background: ${Colors.WHITE};
			margin: 0 1.5rem -0.1rem;
			border: 1px solid ${Colors.GREY.E2};
			border-top-left-radius: 0.4rem;
			border-top-right-radius: 0.4rem;
			transition: height 300ms cubic-bezier(0.7, 0, 0.3, 1);
		}
	}

	.main-card {
		display: flex;
		flex-direction: column;
		width: 100%;
		border-radius: 1.2rem;
		justify-content: flex-end;
		border: 1px solid ${Colors.GREY.E2};
		position: relative;
		overflow: hidden;
		height: 32.2rem;
		clip-path: view-box;
		background: ${Colors.DARK_PURPLE_CARD_BG};

		.image-container,
		.video-container {
			position: absolute;
			top: 0;
			left: 0;
			height: 100%;
			width: 100%;
			z-index: 2;
		}

		.content-container {
			display: flex;
			flex-direction: column;
			justify-content: flex-end;
			z-index: 4;
			width: 100%;
			padding: 8rem 1.6rem 1.6rem;
			background: linear-gradient(
				190.03deg,
				rgba(21, 1, 42, 0) 17.34%,
				#15012a 75.15%
			);
		}

		.card-heading {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			color: ${Colors.WHITE};
			margin-bottom: 0.4rem;
		}

		.card-description {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
			color: ${Colors.GREY.E2};
			white-space: pre-wrap;
			-webkit-line-clamp: 3;
			-webkit-box-orient: vertical;
			overflow: hidden;
			text-overflow: ellipsis;
			margin-bottom: ${({ $isInView }) => ($isInView ? '0.8rem' : '0')};
			display: -webkit-box;
			height: ${({ $isInView }) => ($isInView ? '6rem' : '0')};
			transition: height 300ms cubic-bezier(0.7, 0, 0.3, 1);
		}

		.card-pricing {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
			color: ${Colors.WHITE};
		}
	}

	@media only screen and (min-width: 768px), print {
		width: 28.2rem;
		flex-shrink: unset;

		.main-card {
			height: 35.6rem;

			.content-container {
				padding-top: 9.2rem;
			}

			.card-heading {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
				margin-bottom: 0.8rem;
			}

			.card-description {
				display: -webkit-box;
				height: 0;
				margin-bottom: 0;
			}

			.card-pricing {
				${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
			}
		}

		&:hover {
			.stack {
				top: -0.8rem;

				&-card-1 {
					height: 0.5rem;
				}

				&-card-2 {
					height: 0.5rem;
				}
			}

			.main-card {
				.card-description {
					height: 6rem;
					margin-bottom: 0.8rem;
				}

				.image-container {
					transform: scale(1.1);
					transition: transform 350ms cubic-bezier(0.7, 0, 0.3, 1);
				}
			}
		}
	}

	${({ $isInView }) =>
		$isInView &&
		css`
			@media only screen and (max-width: 767px), print {
				.stack {
					top: -0.8rem;

					&-card-1 {
						height: 0.5rem;
					}

					&-card-2 {
						height: 0.5rem;
					}
				}

				.main-card {
					.image-container {
						transform: scale(1.1);
						transition: transform 350ms cubic-bezier(0.7, 0, 0.3, 1);
					}
				}
			}
		`};

	&:active {
		transform: scale(0.98);
	}
`;
