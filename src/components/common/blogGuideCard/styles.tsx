/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { css } from '@headout/pixie/css';
import { token } from '@headout/pixie/tokens';

import Colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const BlogGuideCardImageContainer = styled.div<{
	lightVariant?: boolean;
}>`
	width: 100%;
	height: ${({ lightVariant }) => (lightVariant ? '13.375rem' : '9.5rem')};
	border-radius: 0.5rem;
	flex-shrink: 0;
	overflow: hidden;
	display: flex;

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
	&.light-card {
		.heading {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
			color: ${Colors.GREY_DS.G2};
		}
		.description {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
			color: ${Colors.GREY_DS.G2};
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

export const BlogGuideCardWrapper = styled.div<{ lightVariant?: boolean }>`
	display: flex;
	flex-direction: column;
	border-radius: 0.75rem;
	background-color: ${({ lightVariant }) =>
		lightVariant ? 'inherit' : Colors.DARK_PURPLE};
	padding: ${({ lightVariant }) =>
		lightVariant ? `0 0 ${token('spacing.space.20')} 0` : '1rem'};

	gap: ${({ lightVariant }) =>
		lightVariant ? token('spacing.space.12') : '1rem'};
	width: 100%;
	height: 100%;
	position: relative;
	margin-bottom: ${({ lightVariant }) => (lightVariant ? '20px' : '1.5rem')};
	border-bottom: ${({ lightVariant }) =>
		lightVariant ? '1px solid #F0F0F0' : 'none'};
	border-radius: ${({ lightVariant }) => (lightVariant ? '0' : 'inherit')};
	overflow: hidden;
	flex-shrink: 0;
	cursor: pointer;

	${({ lightVariant }) =>
		lightVariant &&
		`
		transition: transform 300ms cubic-bezier(0.7, 0, 0.3, 1);
		&:active,
		&:focus {
			transform: scale(0.98);
		}
	`}

	@media only screen and (min-width: 768px), print {
		flex-direction: row;
		height: 25.6875rem;
		width: 36.75rem;
		margin: 0 ${token('spacing.space.12')} 0 ${token('spacing.space.12')};
		border-radius: 12px;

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

export const getInspiredButtonStyles = css.raw({
	width: 'fit-content',
});

export const buttonWrapper = css({
	marginTop: 'space.24',
});
