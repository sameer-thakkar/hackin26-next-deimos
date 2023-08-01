import styled, { css, keyframes } from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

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
	width: ${({ isActive }) => (isActive ? 43.2 : 18.1)}rem;
	height: ${({ isActive }) => (isActive ? 70 : 30)}rem;
	color: ${colors.WHITE};
	position: relative;
	border-radius: 0.8rem;
	transition: all 0.3s;

	${({ isActive }) => isActive && 'margin: 0 4.4rem;'}

	.img {
		width: ${({ isActive }) => (isActive ? 43.2 : 18.1)}rem;
		height: ${({ isActive }) => (isActive ? 70 : 30)}rem;
		border-radius: 0.8rem;
		transition: all 0.3s;
		object-fit: cover;
	}

	@media (max-width: 768px) {
		width: 100vw;
		min-width: 100vw;
		height: 100vh;
		height: ${({ mobileHeight }) => (mobileHeight ?? 0) / 10}rem;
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
	width: ${({ isActive }) => (isActive ? 43.2 : 18.1)}rem;
	background: linear-gradient(
		180deg,
		rgba(0, 0, 0, 0) 0%,
		rgba(0, 0, 0, 0.8) 70%
	);
	position: absolute;
	bottom: 0;
	padding: ${({ isActive }) => (isActive ? 2.4 : 1.2)}rem;

	@media (max-width: 768px) {
		width: 100%;
		background: linear-gradient(
			180deg,
			rgba(0, 0, 0, 0) 0%,
			rgba(0, 0, 0, 0.8) 100%
		);
		z-index: 200;
		padding: ${({ readMore }) =>
			!readMore ? '0 2.4rem 2.4rem' : '2.4rem'};
		padding-bottom: 4.8rem;
	}
`;

export const ReviewerNameRatingContainer = styled.div`
	width: 100%;

	.reviewer-name {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}

	.review-time {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.WHITE};
	}
`;

export const ReviewerNameTimeContainer = styled.div`
	display: flex;
	justify-content: start;
	align-items: center;
	gap: 0.8rem;
	width: 100%;
`;

export const RatingContainer = styled.div`
	margin-top: 0.4rem;

	@media (max-width: 768px) {
		margin-top: 0.2rem;
	}
`;

export const ReviewerDetails = styled.div<{ isActive?: boolean }>`
	display: flex;
	align-items: center;
	margin-bottom: ${({ isActive }) => (isActive ? 1.6 : 0)}rem;

	picture {
		width: auto;
	}

	.reviewer-image {
		width: ${({ isActive }) => (isActive ? 4.8 : 3.2)}rem;
		height: ${({ isActive }) => (isActive ? 4.8 : 3.2)}rem;
		border-radius: 50%;
		margin-right: 0.8rem;
	}

	@media (max-width: 768px) {
		margin-bottom: 1.6rem;
		.reviewer-image {
			width: 4.8rem;
			height: 4.8rem;
		}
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
	max-height: ${({ readMore }) => !readMore && '42rem'};
	padding-right: ${({ readMore }) => !readMore && '1.2rem'};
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
		padding-right: ${({ readMore }) => !readMore && '0.8rem'};
		color: ${colors.GREY.F8};
		animation: none;
	}
`;

export const ReadMoreBtn = styled.button`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
	margin-top: 1.6rem;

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
	top: 2.4rem;
	padding: 0 2.4rem;
	display: flex;
	width: 100%;
`;

export const StoryTimerBar = styled.div<{
	active?: boolean;
	isViewed?: boolean;
}>`
	width: 100%;
	height: 0.3rem;
	border-radius: 0.3rem;
	background: #c4c4c4dd;
	background: ${({ isViewed }) => isViewed && colors.WHITE};
	position: relative;
	margin-right: 0.5rem;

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
	border-radius: 0.3rem;
	background: ${colors.WHITE};
	position: absolute;
	top: 0;
	left: 0;
	animation: ${timerIndicator} ${ANIMATION_DURATION_PER_IMAGE}s linear;
`;
