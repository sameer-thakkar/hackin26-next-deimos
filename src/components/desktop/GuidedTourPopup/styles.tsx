/* eslint-disable-next-line no-restricted-imports */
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
	width: 74.5625rem;
	height: 39.125rem;
	background-color: white;
	position: fixed;
	z-index: 1100;
	top: calc(50vh - 19.5625rem);
	left: calc(50vw - 37.2813rem);
	border-radius: 1.25rem;
	padding: 1.25rem;
	padding-right: 2rem;
	display: flex;
	gap: 2rem;

	${({ isLoading }) =>
		isLoading &&
		`
		justify-content: center;
		align-items: center;
	`};
`;

export const CloseButton = styled.div`
	width: 1.625rem;
	height: 1.625rem;
	position: absolute;
	right: 1.5rem;
	top: 1.5rem;
	border-radius: 0.5rem;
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
	min-width: 19.0625rem;
	width: 19.0625rem;
	display: flex;
	flex-direction: column;

	img {
		border-top-left-radius: 0.5rem;
		border-top-right-radius: 0.5rem;
		margin-bottom: -1.5625rem;
	}

	.side-panel-content-wrapper {
		flex-grow: 1;
		background: linear-gradient(154deg, #fff8ef 11.54%, #f3e9ff 71.65%);
		border-radius: 0.5rem;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		padding: 1.25rem 1rem 1.6875rem;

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
			gap: 0.25rem;
			align-self: flex-start;
			align-items: center;

			& > svg {
				transform: translateY(0.125rem);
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
	padding-top: 0.25rem;
	gap: 1.625rem;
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
	right: 2rem;
	bottom: 1.625rem;
	display: flex;
	gap: 1.5rem;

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
	gap: 0.75rem;

	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${COLORS.GRAY.G2};
	}

	${CalendarWrapper} {
		z-index: 100;
		position: absolute;
		right: 0;
		top: 0;
		transform: translate(0.3125rem, 8.8125rem) scale(0.9);
		box-shadow: 0 0.25rem 1.375rem 0 rgba(0, 0, 0, 0.2),
			0 0.0625rem 0.25rem 0 rgba(0, 0, 0, 0.1);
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
	gap: 1rem;
	flex-direction: column;
	max-width: 100%;
	max-height: 13.875rem;
	overflow: visible;

	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${COLORS.GRAY.G2};
		max-width: fit-content;
		animation: ${({ shakeHeading }) =>
			shakeHeading && 'nudge alternate 50ms 3.5;'};
	}

	${StyledWrapper} {
		max-width: 50.25rem;

		${StyledVariantCardWrapper} {
			width: 15.75rem;
			min-height: 11.375rem;
			box-shadow: none;
			border: 0.0625rem solid ${COLORS.GRAY.G6};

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
				width: 2rem;
				height: 2rem;
			}
		}

		.prev-button {
			left: -1.375rem;
		}

		.next-button {
			right: -1.375rem;
		}
	}
`;

export const TimeWrapper = styled.div<{
	shakeHeading?: boolean;
	isSingleTimeSlot?: boolean;
}>`
	${({ isSingleTimeSlot }) =>
		!isSingleTimeSlot &&
		`border-top: 0.0625rem ${COLORS.GRAY.G6} solid;
        border-bottom: 0.0625rem ${COLORS.GRAY.G6} solid;
        padding: 0.625rem 0;`};

	.single-time-slot-mode {
		padding: 0.875rem;

		.single-time-slot {
			margin-bottom: 0.25rem;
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
    box-shadow: 0 0.125rem 0.5rem 0 rgba(0, 0, 0, 0),
      0 0 0.0625rem 0 rgba(0, 0, 0, 0);
    transform: scale(0.9) translateY(0.8rem);
  }
  to {
    box-shadow: 0 0.125rem 0.5rem 0 rgba(0, 0, 0, 0.1),
      0 0 0.0625rem 0 rgba(0, 0, 0, 0.1);
    transform: scale(1) translateY(0);
  }
`;

export const AnimationWrapper = styled.div`
	position: relative;
	width: 15.625rem;
	height: 5.4375rem;
	box-sizing: border-box;

	& > * {
		position: absolute;
		opacity: 0;
	}

	.top-slide {
		opacity: 1;
		z-index: 3;
		box-shadow: 0 0.125rem 0.5rem 0 rgba(0, 0, 0, 0.1),
			0 0 0.0625rem 0 rgba(0, 0, 0, 0.1);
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
		transform: scale(0.9) translateY(0.8rem);
		box-shadow: 0 0.125rem 0.5rem 0 rgba(0, 0, 0, 0.05),
			0 0 0.0625rem 0 rgba(0, 0, 0, 0.05);
	}

	@media (max-width: 768px) {
		width: calc(100% - 1.875rem);
		height: 3rem;
		margin: 0 1.5rem 0.3125rem;
	}
`;

export const ReviewCardWrapper = styled.div`
	padding: 0.625rem;
	display: flex;
	gap: 1rem;
	width: 15.625rem;
	height: 5rem;
	border-radius: 0.375rem;
	box-sizing: border-box;
	background-color: ${COLORS.BRAND_COLORS.WHITE};
	justify-content: center;
	align-items: center;
	overflow: hidden;

	svg {
		min-width: 1.5rem;
	}

	.review-label {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		position: relative;
		margin: 0;
		margin-right: -1rem;
		padding-right: 1rem;
		color: ${COLORS.GRAY.G2};
		height: 3.75rem;
		max-height: 3.75rem;
		max-width: 11.875rem;
		overflow: hidden;
		display: flex;
		align-items: center;
	}

	@media (max-width: 768px) {
		border-radius: 0.5rem;
		gap: 0.75rem;
		width: 100%;
		height: 3rem;
		padding: 1rem 0.75rem;
		flex-direction: row-reverse;
		margin-top: -0.25rem;

		.review-label {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			max-width: calc(100% - 2.25rem);
			height: 2.3rem;
			max-height: 2.3rem;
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
	margin: auto 0 -0.1875rem;
	max-width: fit-content;

	&::before,
	&::after {
		width: 1.75rem;
		height: 0.0625rem;
		position: absolute;
		transform: translateY(0.5rem);
		content: '';
	}

	&::before {
		left: -2rem;
		background: linear-gradient(
			-90deg,
			#a4563b -3.28%,
			rgba(255, 255, 255, 0) 100%
		);
	}

	&::after {
		right: -2rem;
		background: linear-gradient(
			90deg,
			#a4563b -3.28%,
			rgba(255, 255, 255, 0) 100%
		);
	}

	@media (max-width: 768px) {
		margin: 0.0625rem auto -0.4375rem;
	}
`;

export const MoreDetailsPopup = styled.div`
	cursor: default;
	position: absolute;
	top: 22%;
	transform: translateX(6.75rem);
	max-height: 30.4375rem;
	border-radius: 0.5rem;
	display: flex;
	flex-direction: column;
	gap: 0.75rem;
	padding-bottom: 1.5rem;
	width: 20.4375rem;
	z-index: 100;
	border-radius: 8px;
	box-shadow: 0 0.25rem 1.375rem 0 rgba(0, 0, 0, 0.2),
		0 0.0625rem 0.25rem 0 rgba(0, 0, 0, 0.1);
	background-color: ${COLORS.BRAND_COLORS.WHITE};

	.popup-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.625rem 1rem;
		height: 2.875rem;
		background-color: ${COLORS.GRAY.G8};
		border-top-left-radius: 0.5rem;
		border-top-right-radius: 0.5rem;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		color: ${COLORS.GRAY.G3};

		svg {
			cursor: pointer;

			path {
				stroke: ${COLORS.GRAY.G4};
				stroke-width: 0.0938rem;
			}
		}
	}

	.popup-body {
		padding: 0 1rem;
		display: flex;
		flex-direction: column;
		gap: 1.375rem;

		span {
			h2 {
				${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
				color: ${COLORS.GRAY.G2};
				margin-bottom: 0.5rem;
			}

			div {
				ul {
					list-style-type: inherit;
					color: ${COLORS.GRAY.G2};
					padding-left: 1rem;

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
	width: 15.75rem;
	height: 11.375rem;
	padding: 1rem;
	border-radius: 0.5rem;
	border: 0.0625rem solid ${COLORS.GRAY.G6};
`;

export const LoadingVariantCardWarpper = styled.div`
	display: flex;
	gap: 1.5rem;
`;
