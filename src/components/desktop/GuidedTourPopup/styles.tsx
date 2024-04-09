import styled, { keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { CalendarWrapper } from 'Containers/common/regularCalendarForBroadway';
import { StyledWrapper } from 'Containers/common/variantCardList';

import { SavedTag, StyledPriceBlock } from 'Components/common/priceBlock';
import {
	CardHead,
	StyledVariantCardWrapper,
} from 'Components/common/variantCard';

import TYPE_LABELS from 'Static/typography/labels';

export const GuidedTourPopupOverlay = styled.div`
	@keyframes PopupOverlayOpenAnimation {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	@keyframes PopupOverlayCloseAnimation {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}

	position: fixed;
	left: 0;
	top: 0;
	height: 100vh;
	width: 100vw;
	background-color: #00000059;
	z-index: 1000;
	animation: PopupOverlayOpenAnimation 200ms cubic-bezier(0, 0, 0.3, 1)
		forwards;
`;

export const GuidedTourPopupWrapper = styled.div<{
	isLoading?: boolean;
}>`
	@keyframes PopupOpenAnimation {
		from {
			scale: 0.9;
		}
		to {
			scale: 1;
		}
	}

	@keyframes PopupCloseAnimation {
		from {
			scale: 1;
		}
		to {
			scale: 0.9;
		}
	}

	animation: PopupOpenAnimation 200ms cubic-bezier(0, 0, 0.3, 1) forwards;
	width: 119.3rem;
	height: 62.6rem;
	background-color: white;
	position: fixed;
	z-index: 1100;
	top: calc(50vh - 31.3rem);
	left: calc(50vw - 59.65rem);
	border-radius: 2rem;
	padding: 2rem;
	padding-right: 3.2rem;
	display: flex;
	gap: 3.2rem;

	${({ isLoading }) =>
		isLoading &&
		`
		justify-content: center;
		align-items: center;
	`};
`;

export const CloseButton = styled.div`
	width: 2.6rem;
	height: 2.6rem;
	position: absolute;
	right: 2.4rem;
	top: 2.4rem;
	border-radius: 0.8rem;
	border: 1px solid ${COLORS.GRAY.G5};
	background: ${COLORS.GRAY.G3};
	display: flex;
	justify-content: center;
	align-items: center;
	cursor: pointer;

	path {
		stroke: ${COLORS.BRAND_COLORS.WHITE};
	}
`;

export const PopupSidePanel = styled.aside`
	height: 100%;
	min-width: 30.5rem;
	width: 30.5rem;
	display: flex;
	flex-direction: column;

	img {
		border-top-left-radius: 0.8rem;
		border-top-right-radius: 0.8rem;
		margin-bottom: -2.5rem;
	}

	.side-panel-content-wrapper {
		flex-grow: 1;
		background: linear-gradient(154deg, #fff8ef 11.54%, #f3e9ff 71.65%);
		border-radius: 0.8rem;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.2rem;
		padding: 2rem 1.6rem 2.7rem;

		h1 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)}
			color: ${COLORS.GRAY.G2};

			span {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)}
				color: ${COLORS.BRAND_COLORS.PURPS};
				white-space: nowrap;
			}
		}

		h2 {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
			color: ${COLORS.GRAY.G2};
		}

		.more-details-wrapper {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)}
			text-decoration: underline;
			color: ${COLORS.BRAND_COLORS.HEADOUT_CANDY};
			cursor: pointer;
			display: flex;
			gap: 0.4rem;
			align-self: flex-start;
			align-items: center;

			& > svg {
				transform: translateY(0.2rem);
			}

			&:hover {
				color: ${COLORS.TEXT.HEADOUT_CANDY_1};

				& > svg {
					path {
						stroke: ${COLORS.TEXT.HEADOUT_CANDY_1};
					}
				}
			}
		}
	}
`;

export const SelectionWrapper = styled.article`
	flex-grow: 1;
	display: flex;
	flex-direction: column;
	padding-top: 0.4rem;
	gap: 2.6rem;
`;

export const ButtonsContainer = styled.div<{ $animateButton?: boolean }>`
	@keyframes fadeIn {
		0% {
			opacity: 0;
		}
		60% {
			opacity: 0.8;
		}
		100% {
			opacity: 1;
		}
	}

	position: absolute;
	right: 3.2rem;
	bottom: 2.6rem;
	display: flex;
	gap: 2.4rem;

	${({ $animateButton }) =>
		$animateButton &&
		`button:not(.skip-button-placeholder) {
			animation: fadeIn 300ms ease-in forwards;
		}`}

	.skip-button-placeholder {
		position: absolute;
		right: 0;
	}
`;

export const DateWrapper = styled.div`
	max-width: min-content;
	display: flex;
	flex-direction: column;
	gap: 1.2rem;

	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${COLORS.GRAY.G2};
	}

	${CalendarWrapper} {
		z-index: 100;
		position: absolute;
		right: 0;
		top: 0;
		transform: translate(0.5rem, 14.1rem) scale(0.9);
		box-shadow: 0 0.4rem 2.2rem 0 rgba(0, 0, 0, 0.2),
			0 0.1rem 0.4rem 0 rgba(0, 0, 0, 0.1);
	}
`;

export const VariantWrapper = styled.div<{ shakeHeading?: boolean }>`
	@keyframes nudge {
		from {
			transform: translateX(-5%);
		}
		to {
			transform: translateX(5%);
		}
	}

	display: flex;
	gap: 1.6rem;
	flex-direction: column;
	max-width: 100%;
	max-height: 22.2rem;
	overflow: visible;

	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${COLORS.GRAY.G2};
		max-width: fit-content;
		animation: ${({ shakeHeading }) =>
			shakeHeading && 'nudge alternate 50ms 3.5;'};
	}

	${StyledWrapper} {
		max-width: 80.4rem;

		${StyledVariantCardWrapper} {
			width: 25.2rem;
			min-height: 18.2rem;
			box-shadow: none;
			border: 0.1rem solid ${COLORS.GRAY.G6};

			${CardHead} {
				display: flex;
				flex-direction: column;
				justify-content: space-between;

				${StyledPriceBlock} {
					display: flex;
					flex-wrap: wrap;

					.tour-scratch-price {
						${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
						width: 100%;
					}

					.tour-price {
						${getFontDetailsByLabel(
							TYPE_LABELS.HEADING_PRODUCT_CARD,
						)};
						white-space: nowrap;
					}

					${SavedTag} {
						white-space: nowrap;
					}
				}
			}
		}

		.prev-button,
		.next-button {
			top: 50%;
			z-index: 10;

			svg {
				width: 3.2rem;
				height: 3.2rem;
			}
		}

		.prev-button {
			left: -2.2rem;
		}

		.next-button {
			right: -2.2rem;
		}
	}
`;

export const TimeWrapper = styled.div<{
	shakeHeading?: boolean;
	isSingleTimeSlot?: boolean;
}>`
	${({ isSingleTimeSlot }) =>
		!isSingleTimeSlot &&
		`border-top: 0.1rem ${COLORS.GRAY.G6} solid;
		border-bottom: 0.1rem ${COLORS.GRAY.G6} solid;
		padding: 1rem 0;`};

	.single-time-slot-mode {
		padding: 1.4rem;

		.single-time-slot {
			margin-bottom: 0.4rem;
		}

		.slot-info {
			margin-top: 0;
		}
	}

	#select-time {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${COLORS.GRAY.G2};
		animation: ${({ shakeHeading }) =>
			shakeHeading && 'nudge alternate 50ms 3.5;'};
	}
`;

const topSlideAnimation = keyframes`
  from {
    transform: scale(1);
    opacity: 1;
    transform-origin: bottom;
  }
  to {
    transform: scale(1.1);
    opacity: 0;
    transform-origin: bottom;
  }
`;

const bottomSlideAnimation = keyframes`
  from {
    box-shadow: 0 0.2rem 0.8rem 0 rgba(0, 0, 0, 0),
      0 0 0.1rem 0 rgba(0, 0, 0, 0);
    transform: scale(0.9) translateY(1.28rem);
  }
  to {
    box-shadow: 0 0.2rem 0.8rem 0 rgba(0, 0, 0, 0.1),
      0 0 0.1rem 0 rgba(0, 0, 0, 0.1);
    transform: scale(1) translateY(0);
  }
`;

export const AnimationWrapper = styled.div`
	position: relative;
	width: 25rem;
	height: 8.7rem;
	box-sizing: border-box;

	& > * {
		position: absolute;
		opacity: 0;
	}

	.top-slide {
		opacity: 1;
		z-index: 3;
		box-shadow: 0 0.2rem 0.8rem 0 rgba(0, 0, 0, 0.1),
			0 0 0.1rem 0 rgba(0, 0, 0, 0.1);
		animation: ${topSlideAnimation} 200ms cubic-bezier(0.3, 0, 0.3, 1) 4.5s
			forwards;
	}

	.bottom-slide {
		opacity: 1;
		z-index: 2;
		animation: ${bottomSlideAnimation} 400ms cubic-bezier(0.3, 0, 0.3, 1)
			4.5s forwards;
	}

	.place-holder {
		opacity: 1;
		z-index: 1;
		transform: scale(0.9) translateY(1.28rem);
		box-shadow: 0 0.2rem 0.8rem 0 rgba(0, 0, 0, 0.05),
			0 0 0.1rem 0 rgba(0, 0, 0, 0.05);
	}

	@media (max-width: 768px) {
		width: calc(100% - 3rem);
		height: 4.8rem;
		margin: 0 2.4rem 0.5rem;
	}
`;

export const ReviewCardWrapper = styled.div`
	padding: 1rem;
	display: flex;
	gap: 1.6rem;
	width: 25rem;
	height: 8rem;
	border-radius: 0.6rem;
	box-sizing: border-box;
	background-color: ${COLORS.BRAND_COLORS.WHITE};
	justify-content: center;
	align-items: center;
	overflow: hidden;

	svg {
		min-width: 2.4rem;
	}

	.review-label {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		position: relative;
		margin: 0;
		margin-right: -1.6rem;
		padding-right: 1.6rem;
		color: ${COLORS.GRAY.G2};
		height: 6rem;
		max-height: 6rem;
		max-width: 19rem;
		overflow: hidden;
		display: flex;
		align-items: center;
	}

	@media (max-width: 768px) {
		border-radius: 0.8rem;
		gap: 1.2rem;
		width: 100%;
		height: 4.8rem;
		padding: 1.6rem 1.2rem;
		flex-direction: row-reverse;
		margin-top: -0.4rem;

		.review-label {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			max-width: calc(100% - 3.6rem);
			height: 3.68rem;
			max-height: 3.68rem;
		}

		svg {
			transform: scale(-1, 1);
		}
	}
`;

export const AnimationHeader = styled.div`
	position: relative;
	${getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE_LARGE)}
	color: ${COLORS.TEXT.PEACHY_ORANGE_3};
	text-transform: uppercase;
	margin: auto 0 -0.3rem;
	max-width: fit-content;

	&::before,
	&::after {
		width: 2.8rem;
		height: 0.1rem;
		position: absolute;
		transform: translateY(0.8rem);
		content: '';
	}

	&::before {
		left: -3.2rem;
		background: linear-gradient(
			-90deg,
			#a4563b -3.28%,
			rgba(255, 255, 255, 0) 100%
		);
	}

	&::after {
		right: -3.2rem;
		background: linear-gradient(
			90deg,
			#a4563b -3.28%,
			rgba(255, 255, 255, 0) 100%
		);
	}

	@media (max-width: 768px) {
		margin: 0.1rem auto -0.7rem;
	}
`;

export const MoreDetailsPopup = styled.div`
	cursor: default;
	position: absolute;
	top: 22%;
	transform: translateX(10.8rem);
	max-height: 48.7rem;
	border-radius: 0.8rem;
	display: flex;
	flex-direction: column;
	gap: 1.2rem;
	padding-bottom: 2.4rem;
	width: 32.7rem;
	z-index: 100;
	border-radius: 8px;
	box-shadow: 0 0.4rem 2.2rem 0 rgba(0, 0, 0, 0.2),
		0 0.1rem 0.4rem 0 rgba(0, 0, 0, 0.1);
	background-color: ${COLORS.BRAND_COLORS.WHITE};

	.popup-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1rem 1.6rem;
		height: 4.6rem;
		background-color: ${COLORS.GRAY.G8};
		border-top-left-radius: 0.8rem;
		border-top-right-radius: 0.8rem;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		color: ${COLORS.GRAY.G3};

		svg {
			cursor: pointer;

			path {
				stroke: ${COLORS.GRAY.G4};
				stroke-width: 0.15rem;
			}
		}
	}

	.popup-body {
		padding: 0 1.6rem;
		display: flex;
		flex-direction: column;
		gap: 2.2rem;

		span {
			h2 {
				${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
				color: ${COLORS.GRAY.G2};
				margin-bottom: 0.8rem;
			}

			div {
				ul {
					list-style-type: inherit;
					color: ${COLORS.GRAY.G2};
					padding-left: 1.6rem;

					li {
						${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
						color: ${COLORS.GRAY.G2};

						p {
							${getFontDetailsByLabel(
								TYPE_LABELS.PARAGRAPH_REGULAR,
							)};
							color: ${COLORS.GRAY.G2};
						}
					}
				}

				p {
					${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
					color: ${COLORS.GRAY.G2};
				}
			}
		}
	}
`;

export const TransparentOverlay = styled.div`
	position: fixed;
	width: 100%;
	height: 100%;
	left: 0;
	top: 0;
	z-index: 10;
	cursor: default;
`;

export const LoadingVariantWrapper = styled.div`
	width: 25.2rem;
	height: 18.2rem;
	padding: 1.6rem;
	border-radius: 0.8rem;
	border: 0.1rem solid ${COLORS.GRAY.G6};
`;

export const LoadingVariantCardWarpper = styled.div`
	display: flex;
	gap: 2.4rem;
`;
