import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const BlogGuideCardImageContainer = styled.div`
	width: 100%;
	height: 15.2rem;
	border-radius: 0.8rem;
	flex-shrink: 0;
	overflow: hidden;

	.guide-cover-image {
		object-fit: cover;
		height: 100%;
		width: 100%;
		transition: transform 0.4s cubic-bezier(0.7, 0, 0.3, 1);
	}

	@media only screen and (min-width: 768px), print {
		width: 26.2rem;
		height: 37.9rem;
	}
`;

export const BlogGuideCardContent = styled.div<{
	$showCityFeatures?: boolean;
}>`
	.heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		letter-spacing: 0.08rem;
		color: ${Colors.WHITE};
		margin-bottom: 0.4rem;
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
		margin: 1.6rem 0;
	}

	.features-list {
		list-style: none;
		color: ${Colors.WHITE};
		display: flex;
		flex-direction: column;
		gap: 1.2rem;
		margin-bottom: 2.4rem;

		.feature-item {
			display: flex;
			flex-direction: row;
			align-items: center;
			gap: 0.8rem;

			.info-icon {
				height: 1.6rem;
				width: 1.6rem;
				object-fit: contain;
			}

			.info-text {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			}
		}
	}

	.get-inspired-cta {
		background: ${Colors.WHITE};
		padding: 0.8rem 1.2rem 1rem;
		border-radius: 0.4rem;
		display: flex;
		width: fit-content;
		margin-top: ${({ $showCityFeatures }) =>
			$showCityFeatures ? 0 : '2.4rem'};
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
	bottom: -2.4rem;
	right: -2.4rem;
	height: 14.6rem;
	width: 15.5rem;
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
	bottom: 1.6rem;
	right: 11.8rem;
	height: 1.8rem;
	width: 1.6rem;
	transition: all 0.4s cubic-bezier(0.7, 0, 0.3, 1);

	.bubble {
		height: 100%;
		width: 100%;
		object-fit: contain;
		opacity: 0.4;
	}

	@media only screen and (min-width: 768px), print {
		bottom: 4rem;
		right: 14.2rem;
	}
`;

export const BlogGuideCardWrapper = styled.div`
	display: flex;
	flex-direction: column;
	border-radius: 1.2rem;
	background-color: ${Colors.DARK_PURPLE};
	padding: 1.6rem 1.6rem 2.4rem 1.6rem;
	gap: 1.6rem;
	width: 100%;
	height: 100%;
	position: relative;
	margin-bottom: 2.4rem;
	overflow: hidden;
	flex-shrink: 0;
	cursor: pointer;

	@media only screen and (min-width: 768px), print {
		flex-direction: row;
		height: 41.1rem;
		width: 58.8rem;
		padding: 1.6rem;
		margin: 1.2rem 1.2rem 0 0;

		&:hover {
			${BlogGuideCardImageContainer} {
				.guide-cover-image {
					transform: scale(1.1);
				}
			}

			${BlogBgMapImageContainer} {
				bottom: -3rem;
				right: -3rem;
			}

			${BlogBgBubbleImageContainer} {
				bottom: -1rem;
				right: 11.2rem;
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
