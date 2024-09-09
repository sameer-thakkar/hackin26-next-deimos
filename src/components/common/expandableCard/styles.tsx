/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledSliderCard = styled.div<{
	$isExpanded?: boolean;
	$hideDescriptionByDefault?: boolean;
	$scaleUpEffect?: boolean;
	$expandedContentLineClamp?: number;
	$expandedContentHeight?: string;
	$isOnScreen?: boolean;
	$skipTransition?: boolean;
	$wideCardVariant?: boolean;
	$overflowingDescription?: boolean;
	$hasNoDescription?: boolean;
	$cursor: string;
}>`
	display: flex;
	width: 16.875rem;
	height: 20.125rem;
	position: relative;
	flex-shrink: 0;
	margin-right: 1rem;
	cursor: ${({ $cursor }) => $cursor};
	z-index: 0;
	${({ $scaleUpEffect, $isOnScreen }) =>
		$scaleUpEffect &&
		`    @media (max-width: 768px) {
        transition: transform 0.5s ease-out;
        transform: scale(0.8) translateX(-2.25rem);
        ${$isOnScreen && `transform: scale(1) translateX(0);`}
	}
	`}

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
		background: ${Colors.DARK_PURPLE_CARD_BG};
	}

	.card-image-container,
	.card-video-container {
		height: 100%;
		width: 100%;
		z-index: 1;
		position: absolute;
		left: 0;
		top: 0;
	}

	.card-image-container {
		img {
			height: 100% !important;
			width: 100%;
			object-fit: cover;
		}
	}

	.card-rank-tag-wrapper {
		position: absolute;
		top: -0.375rem;
		left: 0.75rem;
		display: flex;
	}

	.card-rank-tag {
		background: ${Colors.CANDY_1};
		height: 1.25rem;
		width: 1.75rem;
		display: flex;
		align-items: center;
		justify-content: center;
		position: relative;
		z-index: 4;

		&-text {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
			color: ${Colors.WHITE};
			padding-top: 0.375rem;
		}

		&-shadow {
			height: 0;
			width: 0;
			z-index: 2;
		}

		&--shadow-left {
			border: 0.25rem solid transparent;
			border-bottom: 0.25rem solid #7d003c;
			border-right: 0.25rem solid #7d003c;
		}

		&--shadow-right {
			border: 0.25rem solid transparent;
			border-bottom: 0.25rem solid #7d003c;
			border-left: 0.25rem solid #7d003c;
		}

		&:before {
			content: '';
			position: absolute;
			top: 1.1875rem;
			left: 0;
			border-left: 0.875rem solid ${Colors.CANDY_1};
			border-bottom: 0.5rem solid transparent;
			border-top: 0.5rem solid ${Colors.CANDY_1};
		}

		&:after {
			content: '';
			position: absolute;
			top: 1.1875rem;
			right: 0;
			border-right: 0.875rem solid ${Colors.CANDY_1};
			border-bottom: 0.5rem solid transparent;
			border-top: 0.5rem solid ${Colors.CANDY_1};
		}
	}

	.card-content {
		display: flex;
		flex-direction: column;
		color: ${Colors.WHITE};
		z-index: 3;
		padding: 1rem;
		background: linear-gradient(
			188.04deg,
			rgba(21, 1, 42, 0) 12.76%,
			#15012a 58.47%
		);
		transition: background 500ms cubic-bezier(0.48, 0, 0.58, 1);
		justify-content: flex-end;

		&-pills-container {
			display: flex;
			gap: 0.5rem;
			margin-bottom: 0.75rem;
			flex-wrap: wrap;
			width: 100%;
		}

		&-heading {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			color: ${Colors.WHITE};
			margin-bottom: 0.5rem;
		}

		&-description {
			white-space: pre-wrap;
			-webkit-line-clamp: 3;
			-webkit-box-orient: vertical;
			overflow: hidden;
			text-overflow: ellipsis;
			margin-bottom: 0.5rem;
			max-width: 22rem;
			display: -webkit-box;
			height: ${({ $hideDescriptionByDefault }) =>
				$hideDescriptionByDefault ? '0' : '3.75rem'};
			transition: height 300ms cubic-bezier(0.7, 0, 0.3, 1) 100ms;

			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
			color: ${Colors.WHITE};
		}
		&-description * {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
			font-size: 0.875rem;
			line-height: 1.25rem;
			color: ${Colors.WHITE} !important;
		}

		&-persona-info {
			&-container {
				display: flex;
				gap: 0.25rem;
				align-items: center;
				margin-bottom: 0.25rem;
			}

			&-label {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
				color: ${Colors.WHITE};
				margin-bottom: 0.125rem;
			}
		}
	}

	.content-wrapper {
		display: flex;
		flex-direction: column;
		padding-top: 5rem;
	}

	@media only screen and (min-width: 768px), print {
		width: 24rem;
		height: 21.6875rem;
		margin-right: 0;
		animation: unset;
		transition: ${({ $skipTransition }) =>
			$skipTransition
				? 'none'
				: 'width 400ms cubic-bezier(0.25, 1, 0.25, 1)'};
		will-change: width;

		.card-image-container {
			height: ${({ $hasNoDescription }) =>
				$hasNoDescription ? '100%' : '15rem'};
		}

		.card-video-container {
			width: ${({ $hasNoDescription }) =>
				$hasNoDescription ? '49.5rem' : '34.7rem'};
			height: 21.6875rem;
			right: 0;
			left: unset;
		}

		.card-content {
			background: linear-gradient(
				183.16deg,
				rgba(21, 1, 42, 0) 6.84%,
				#15012a 39.82%
			);

			&-heading {
				margin-bottom: 0.75rem;
			}

			&-description {
				height: 3.75rem;
				transition: height 450ms cubic-bezier(0.7, 0, 0.3, 1);
				margin-bottom: 0.75rem;
			}

			&-pills-container {
				width: 22rem;
				max-width: 22rem;
				margin-bottom: 1rem;
			}

			&-persona-info {
				&-container {
					width: 22rem;
					max-width: 22rem;
				}

				&-label {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
				}
			}
		}

		.card-rank-tag {
			height: 1.5rem;
			width: 2.125rem;

			&-text {
				padding-top: 0.5rem;
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			}

			&:before {
				top: 1.5rem;
				border-left: 1.125rem solid ${Colors.CANDY_1};
				border-bottom: 0.5625rem solid transparent;
				border-top: 0.5625rem solid ${Colors.CANDY_1};
			}

			&:after {
				top: 1.5rem;
				border-right: 1.0625rem solid ${Colors.CANDY_1};
				border-bottom: 0.5625rem solid transparent;
				border-top: 0.5625rem solid ${Colors.CANDY_1};
			}
		}
	}

	// Expanded Card Styles
	${({
		$isExpanded,
		$overflowingDescription,
		$hasNoDescription,
		$expandedContentLineClamp,
		$expandedContentHeight,
	}) =>
		$isExpanded &&
		css`
			@media only screen and (min-width: 768px), print {
				width: 49.5rem;

				.card-content {
					height: 100%;
					padding-right: 9.375rem;
					padding-top: unset;
					width: fit-content;
					min-width: ${$hasNoDescription ? '28.125rem' : 'unset'};
					background: ${$hasNoDescription
						? 'linear-gradient(266.37deg, rgba(21, 1, 42, 0) 9.39%, rgba(21, 1, 42, 0.61) 24.78%, #15012A 39.92%)'
						: 'linear-gradient(271.47deg, rgba(21, 1, 42, 0) 8.67%, #15012a 39.48%)'};

					&-description {
						-webkit-line-clamp: ${$expandedContentLineClamp ?? '5'};
						height: ${$overflowingDescription
							? $expandedContentHeight || '6.25rem'
							: '3.75rem'}; // if theres overflowing content, slides up by increasing the height
					}
				}
			}
		`};

	// Two Card Variant Styles
	${({ $wideCardVariant }) =>
		$wideCardVariant &&
		css`
			@media only screen and (min-width: 768px), print {
				width: 36.75rem;

				.card-content {
					background: linear-gradient(
						246.85deg,
						rgba(21, 1, 42, 0) 31.45%,
						rgba(21, 1, 42, 0.48) 41.42%,
						#15012a 59.22%
					);
					height: 100%;
					width: 100%;
				}

				.card-image-container {
					width: 34.7rem;
					height: 21.6875rem;
					right: 0;
					left: unset;
				}
			}
		`};
`;
