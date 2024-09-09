/* eslint-disable-next-line no-restricted-imports */
import styled, { css, keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { ANIMATION_DURATION_PER_IMAGE } from 'Hooks/useReviewStory';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StoryContainer = styled.div<{
	isActive?: boolean;
	/**
	 * need this to adjust to different mobile viewport heights
	 * against different UI elements of the browser / OS
	 * as 100vh is not very reliable
	 */
	mobileHeight?: number;
}>`
	width: ${({ isActive }) => (isActive ? 27 : 11.3125)}rem;
	height: ${({ isActive }) => (isActive ? 43.75 : 18.75)}rem;
	color: ${colors.WHITE};
	position: relative;
	border-radius: 0.5rem;
	transition: all 0.3s;

	${({ isActive }) => isActive && 'margin: 0 2.75rem;'}

	.img {
		width: ${({ isActive }) => (isActive ? 27 : 11.3125)}rem;
		height: ${({ isActive }) => (isActive ? 43.75 : 18.75)}rem;
		border-radius: 0.5rem;
		transition: all 0.3s;
		object-fit: cover;
	}

	@media (max-width: 768px) {
		width: 100vw;
		min-width: 100vw;
		height: 100vh;
		height: ${({ mobileHeight }) => (mobileHeight ?? 0) / 16}rem;
		margin: 0;

		.img {
			width: 100vw;
			min-width: 100vw;
			height: 100%;
			border-radius: 0;
		}
	}
`;

export const ReviewCaptionContainer = styled.div<{
	readMore?: boolean;
	isActive?: boolean;
}>`
	width: ${({ isActive }) => (isActive ? 27 : 11.3125)}rem;
	background: linear-gradient(
		180deg,
		rgba(0, 0, 0, 0) 0%,
		rgba(0, 0, 0, 0.8) 70%
	);
	position: absolute;
	bottom: 0;
	padding: ${({ isActive }) => (isActive ? 1.5 : 0.75)}rem;

	@media (max-width: 768px) {
		width: 100%;
		background: linear-gradient(
			180deg,
			rgba(0, 0, 0, 0) 0%,
			rgba(0, 0, 0, 0.8) 100%
		);
		z-index: 200;
		padding: ${({ readMore }) =>
			!readMore ? '0 1.5rem 1.5rem' : '1.5rem'};
		padding-bottom: 3rem;
	}
`;

export const ReviewerNameRatingContainer = styled.div`
	width: 100%;
`;

export const ReviewerNameTimeContainer = styled.div`
	display: flex;
	justify-content: start;
	align-items: start;
	flex-direction: column;
	gap: 0.25rem;
	width: 100%;
`;

export const ReviewerCountryTimeContainer = styled.div`
	grid-area: country-date;
	display: flex;
	justify-content: start;
	align-items: center;

	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	color: ${colors.GREY.F8};

	.review-country-name {
		&::after {
			content: '';
			display: inline-block;
			height: 0.25rem;
			width: 0.25rem;
			border-radius: 0.25rem;
			background: #d9d9d9;
			margin: 0 0.375rem;
			transform: translateY(-50%);
		}
	}
`;

export const RatingContainer = styled.div`
	grid-area: rating;
	margin-top: 0.25rem;

	svg {
		height: 1rem;
		width: 1rem;
	}

	.star-count {
		color: ${colors.BRAND_COLORS.HEADOUT_CANDY};
	}

	@media (max-width: 768px) {
		margin-top: 0.5rem;
	}
`;

export const ReviewerCountryFlag = styled.div`
	display: inline-block;
	border-radius: 50%;
	overflow: hidden;
	position: absolute;

	height: 1.25rem;
	width: 1.25rem;
	right: -0.125rem;
	bottom: -0.0313rem;
	border: 0.0313rem solid ${colors.GREY_DS.G6};

	img {
		transform: scale(1.5);
	}
`;

export const ReviewerImage = styled.div`
	grid-area: image;
	border-radius: 50%;
	width: 3rem;
	height: 3rem;
	position: relative;

	img {
		min-width: 3rem;
		min-height: 3rem;
		border-radius: 50%;
	}
`;

export const ReviewerDetails = styled.div<{ isActive?: boolean }>`
	display: grid;
	grid-template-areas: 'image name' 'image country-date' 'rating rating';
	grid-template-columns: min-content max-content;
	row-gap: 0.25rem;
	column-gap: 0.625rem;
	align-items: center;
	margin-bottom: ${({ isActive }) => (isActive ? 0.75 : 0)}rem;

	picture {
		width: auto;
	}

	${ReviewerImage} {
		transition: opacity 0.3s;
		opacity: ${({ isActive }) => (isActive ? 1 : 0)};
		${ReviewerCountryFlag} {
			img {
				min-width: 1.25rem;
				min-height: 1.25rem;
			}
		}
	}

	.reviewer-name {
		grid-area: name;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

const opacityAnimation = keyframes`
	0% {
		opacity: 0;
	}

	30% {
		opacity: 0;
	}

	100% {
		opacity: 1;
	}
`;

export const ReviewContent = styled.div<{
	readMore?: boolean;
}>`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
	display: -webkit-box;
	-webkit-line-clamp: ${({ readMore }) => (readMore ? 4 : null)};
	-webkit-box-orient: vertical;
	overflow: ${({ readMore }) => (!readMore ? 'scroll' : 'hidden')};
	max-height: ${({ readMore }) => !readMore && '26.25rem'};
	padding-right: ${({ readMore }) => !readMore && '0.75rem'};
	animation: 0.3s linear 0s ${opacityAnimation};
	transition: all 0.3s;
	opacity: 1;

	.read-more {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
	}

	&::-webkit-scrollbar {
		display: none;
	}

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		max-height: ${({ readMore }) => !readMore && '60vh'};
		padding-right: ${({ readMore }) => !readMore && '0.5rem'};
		color: ${colors.GREY.F8};
		animation: none;
	}
`;

export const ReadMoreBtn = styled.button`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
	margin-top: 1rem;

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	}
`;

const noResponse = css`
	touch-action: none;
	pointer-events: none;
`;

export const OverlayContainer = styled.div<{ isActive?: boolean }>`
	${({ isActive }) => isActive && noResponse}
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	background: rgba(0, 0, 0, 0.6);
	opacity: ${({ isActive }) => (isActive ? 1 : 0)};
	display: ${({ isActive }) => (isActive ? 'block' : 'none')};
	transition: all 0.3s;
`;

export const StoryTimerContainer = styled.div`
	position: absolute;
	top: 1.5rem;
	padding: 0 1.5rem;
	display: flex;
	width: 100%;
`;

export const StoryTimerBar = styled.div<{
	active?: boolean;
	isViewed?: boolean;
}>`
	width: 100%;
	height: 0.1875rem;
	border-radius: 0.1875rem;
	background: #c4c4c4dd;
	background: ${({ isViewed }) => isViewed && colors.WHITE};
	position: relative;
	margin-right: 0.3125rem;

	&:last-child {
		margin-right: 0;
	}
`;

export const timerIndicator = keyframes`
	from {
		width: 0;
	}

	to {
		width: 100%;
	}
`;

export const StoryTimerIndicator = styled.div`
	height: 100%;
	width: 0;
	border-radius: 0.1875rem;
	background: ${colors.WHITE};
	position: absolute;
	top: 0;
	left: 0;
	animation: ${timerIndicator} ${ANIMATION_DURATION_PER_IMAGE}s linear;
`;
