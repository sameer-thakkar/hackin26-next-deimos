/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledCollectionStackCard = styled.div<{
	$isInView?: boolean;
}>`
	display: flex;
	flex-direction: column;
	width: 16.875rem;
	flex-shrink: 0;
	position: relative;
	transition: transform 300ms cubic-bezier(0.7, 0, 0.3, 1);

	.stack {
		display: flex;
		flex-direction: column;
		width: 100%;
		position: absolute;
		left: 0;
		top: -0.875rem;
		transition: top 300ms cubic-bezier(0.7, 0, 0.3, 1);

		&-card-1 {
			height: 0.4375rem;
			margin: 0 1.625rem -0.0625rem;
			background: ${Colors.GREY.G8};
			border: 1px solid ${Colors.GREY.E2};
			border-top-left-radius: 0.2344rem;
			border-top-right-radius: 0.2344rem;
			transition: height 300ms cubic-bezier(0.7, 0, 0.3, 1);
		}

		&-card-2 {
			height: 0.5625rem;
			background: ${Colors.WHITE};
			margin: 0 0.9375rem -0.0625rem;
			border: 1px solid ${Colors.GREY.E2};
			border-top-left-radius: 0.25rem;
			border-top-right-radius: 0.25rem;
			transition: height 300ms cubic-bezier(0.7, 0, 0.3, 1);
		}
	}

	.main-card {
		display: flex;
		flex-direction: column;
		width: 100%;
		border-radius: 0.75rem;
		justify-content: flex-end;
		border: 1px solid ${Colors.GREY.E2};
		position: relative;
		overflow: hidden;
		height: 20.125rem;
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
			padding: 5rem 1rem 1rem;
			background: linear-gradient(
				186deg,
				rgba(21, 1, 42, 0) 17.34%,
				#15012a 75.15%
			);
		}

		.card-heading {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			color: ${Colors.WHITE};
			margin-bottom: 0.25rem;
		}

		.card-description {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
			color: ${Colors.GREY.E2};
			white-space: pre-wrap;
			-webkit-line-clamp: 3;
			-webkit-box-orient: vertical;
			overflow: hidden;
			text-overflow: ellipsis;
			margin-bottom: ${({ $isInView }) => ($isInView ? '0.5rem' : '0')};
			display: -webkit-box;
			height: ${({ $isInView }) => ($isInView ? '3.75rem' : '0')};
			transition: height 300ms cubic-bezier(0.7, 0, 0.3, 1);
		}

		.card-pricing {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
			color: ${Colors.WHITE};
		}
	}

	@media only screen and (min-width: 768px), print {
		width: 17.625rem;
		flex-shrink: unset;

		.main-card {
			height: 22.25rem;

			.content-container {
				padding-top: 6.375rem;
			}

			.card-heading {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
				margin-bottom: 0.5rem;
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
				top: -0.5rem;

				&-card-1 {
					height: 0.3125rem;
				}

				&-card-2 {
					height: 0.3125rem;
				}
			}

			.main-card {
				.card-description {
					height: 3.75rem;
					margin-bottom: 0.5rem;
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
					top: -0.5rem;

					&-card-1 {
						height: 0.3125rem;
					}

					&-card-2 {
						height: 0.3125rem;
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
