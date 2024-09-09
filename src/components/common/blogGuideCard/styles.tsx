/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const BlogGuideCardImageContainer = styled.div`
	width: 100%;
	height: 9.5rem;
	border-radius: 0.5rem;
	flex-shrink: 0;
	overflow: hidden;

	.guide-cover-image {
		object-fit: cover;
		height: 100%;
		width: 100%;
		transition: transform 0.4s cubic-bezier(0.7, 0, 0.3, 1);
	}

	@media only screen and (min-width: 768px), print {
		width: 16.375rem;
		height: 23.6875rem;
	}
`;

export const BlogGuideCardContent = styled.div<{
	$showCityFeatures?: boolean;
}>`
	.heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		letter-spacing: 0.05rem;
		color: ${Colors.WHITE};
		margin-bottom: 0.25rem;
	}

	.description {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		color: ${Colors.GREY.F0};
	}

	.separator {
		border: none;
		height: 1px;
		width: 100%;
		background: linear-gradient(
			270deg,
			rgba(255, 255, 255, 0) 0%,
			rgba(255, 255, 255, 0.3) 100%
		);
		margin: 1rem 0;
	}

	.features-list {
		list-style: none;
		color: ${Colors.WHITE};
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		margin-bottom: 1.5rem;

		.feature-item {
			display: flex;
			flex-direction: row;
			align-items: center;
			gap: 0.5rem;

			.info-icon {
				height: 1rem;
				width: 1rem;
				object-fit: contain;
			}

			.info-text {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			}
		}
	}

	.get-inspired-cta {
		background: ${Colors.WHITE};
		padding: 0.5rem 0.75rem 0.625rem;
		border-radius: 0.25rem;
		display: flex;
		width: fit-content;
		margin-top: ${({ $showCityFeatures }) =>
			$showCityFeatures ? 0 : '1.5rem'};
		transition: all 0.3s cubic-bezier(0.7, 0, 0.3, 1);

		.cta-text {
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
			color: ${Colors.GREY['44']};
		}

		&:active {
			transform: scale(0.95);
		}
	}

	@media only screen and (min-width: 768px), print {
		.description {
			display: -webkit-box;
			-webkit-line-clamp: 3;
			-webkit-box-orient: vertical;
			overflow: hidden;
			text-overflow: ellipsis;
		}
	}
`;

export const BlogBgMapImageContainer = styled.div`
	position: absolute;
	bottom: -1.5rem;
	right: -1.5rem;
	height: 9.125rem;
	width: 9.6875rem;
	transition: all 0.4s cubic-bezier(0.7, 0, 0.3, 1);

	.map-img {
		height: 100%;
		width: 100%;
		object-fit: contain;
		opacity: 0.4;
	}

	@media only screen and (min-width: 768px), print {
		bottom: 0;
		right: 0;
	}
`;

export const BlogBgBubbleImageContainer = styled.div`
	position: absolute;
	bottom: 1rem;
	right: 7.375rem;
	height: 1.125rem;
	width: 1rem;
	transition: all 0.4s cubic-bezier(0.7, 0, 0.3, 1);

	.bubble {
		height: 100%;
		width: 100%;
		object-fit: contain;
		opacity: 0.4;
	}

	@media only screen and (min-width: 768px), print {
		bottom: 2.5rem;
		right: 8.875rem;
	}
`;

export const BlogGuideCardWrapper = styled.div`
	display: flex;
	flex-direction: column;
	border-radius: 0.75rem;
	background-color: ${Colors.DARK_PURPLE};
	padding: 1rem 1rem 1.5rem 1rem;
	gap: 1rem;
	width: 100%;
	height: 100%;
	position: relative;
	margin-bottom: 1.5rem;
	overflow: hidden;
	flex-shrink: 0;
	cursor: pointer;

	@media only screen and (min-width: 768px), print {
		flex-direction: row;
		height: 25.6875rem;
		width: 36.75rem;
		padding: 1rem;
		margin: 0.75rem 0.75rem 0 0;

		&:hover {
			${BlogGuideCardImageContainer} {
				.guide-cover-image {
					transform: scale(1.1);
				}
			}

			${BlogBgMapImageContainer} {
				bottom: -1.875rem;
				right: -1.875rem;
			}

			${BlogBgBubbleImageContainer} {
				bottom: -0.625rem;
				right: 7rem;
			}
		}

		&:not:hover {
			${BlogGuideCardImageContainer} {
				.guide-cover-image {
					transform: scale(1);
				}
			}
		}
	}
`;
