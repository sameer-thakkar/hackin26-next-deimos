import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const ReviewWrapper = styled.div`
	position: relative;
	margin-top: 3.2rem;

	@media (max-width: 768px) {
		max-width: 100%;
		word-break: break-word;
	}
`;

export const ReviewHeader = styled.div`
	display: grid;
	grid-template-columns: max-content min-content auto;
	grid-template-rows: repeat(2, max-content);
	grid-column-gap: 0.5rem;

	margin: 1rem 0 1.6rem 0;
	align-items: center;

	.review-time {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		color: ${colors.GREY_DS.G3};
		margin-left: auto;
	}

	.reviewer-name {
		overflow: hidden;
		width: 100%;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY_DS.G2};
		text-overflow: ellipsis;
		word-wrap: break-word;
		white-space: nowrap;
		margin-bottom: 0.4rem;
	}

	@media (max-width: 768px) {
		.reviewer-name {
			margin-bottom: 0.2rem;
		}
	}
`;

export const ReviewerImage = styled.div`
	grid-row-start: span 2;
	margin-right: 0.8rem;
	width: 4.8rem;
	height: 4.8rem;

	.reviewer-image {
		border-radius: 50%;
		margin: 0 auto;
	}
`;

export const RatingContainer = styled.div`
	grid-column-start: span 2;
`;

export const ReviewContentWrapper = styled.div`
	display: inline-block;
	flex: 1;
	word-break: break-word;
	hyphens: auto;
`;

export const ReviewContent = styled.div<{ readMore?: boolean }>`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
	display: -webkit-box;
	-webkit-line-clamp: ${({ readMore }) => (readMore ? 2 : null)};
	-webkit-box-orient: vertical;
	overflow: hidden;

	@media (max-width: 768px) {
		line-height: 2rem;
		font-size: 1.4rem;
	}
`;

export const ReadMoreBtn = styled.button`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
	margin-top: 0.4rem;

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
	}
`;

export const DesktopCarouselContainer = styled.div`
	max-width: 79.2rem;
	margin: 20px 0 32px 0;
	width: 100%;

	.review-media-carousel {
		border-radius: 0.6rem;

		.arrow-button-list {
			transform: none;
			width: 100%;
		}

		.review-image-container {
			width: 18rem;
			height: 24rem;
			margin-right: 2.4rem;
			border-radius: 0.6rem;
			cursor: pointer;

			img {
				width: 18rem;
				height: 24rem;
				border-radius: 0.6rem;
			}
		}

		.prev-button-wrapper,
		.next-button-wrapper {
			top: 12rem;
		}
	}
`;

export const MobileCarouselContainer = styled.div`
	display: flex;
	margin-top: 1.6rem;
	margin-bottom: 3.2rem;
`;

export const MobileCarouselWrapper = styled.div`
	width: 9.8rem;
	height: 13.2rem;
	margin-right: 1.6rem;
	overflow: hidden;
	border-radius: 0.4rem;

	:last-child {
		margin-right: 0;
		position: relative;
	}
`;

export const MobileCarouselLastSlide = styled.div`
	background: linear-gradient(0deg, rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6));
	width: 9.8rem;
	height: 13.2rem;
	margin-right: 1.6rem;
	overflow: hidden;
	border-radius: 0.4rem;
	color: ${colors.WHITE};
	position: absolute;
	top: 0;

	.flexContainer {
		display: flex;
		height: 100%;
		align-items: center;
		justify-content: center;
	}

	.balanceImages {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	}
`;

export const ModalStoryContainer = styled.div`
	.modal-story-carousel {
		max-width: 79.2rem;
		margin: 2rem 0 3.2rem 0;
		width: 100%;
		position: relative;

		.modal-stoty-container {
			width: 43.8rem;
			height: 70rem;
		}

		.arrow-button-list {
			transform: none;
			width: 100%;
		}

		.prev-button-wrapper,
		.next-button-wrapper {
			top: 35rem;
			right: -5rem;
			padding: 10rem;
		}

		.prev-button-wrapper {
			left: -5rem;
		}
	}
`;

export const ModalContainer = styled.div`
	.story-modal-container {
		background: ${colors.BLACK};
		z-index: 200001;
		padding: 0;
		margin: 0;
	}

	.core-modal-content {
		background: none;
		min-width: auto;
		min-height: 70rem;
	}
`;

export const LocalizeText = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
	color: ${colors.LINK_BLUE};
	margin-top: 0.8rem;
	cursor: pointer;

	&:hover {
		text-decoration: underline;
	}

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
	}
`;
