import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';
import { COLORS } from '@headout/fresh-aer';

import { SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME } from 'Constants/constants';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const PanelWrapper = styled.aside<{
	closing: boolean;
	hasPromotionBanner?: boolean;
}>`
	@keyframes slideIn {
		from {
			transform: translateX(100%);
		}
		to {
			transform: translateX(0);
		}
	}
	@keyframes slideOut {
		from {
			transform: translateX(0);
		}
		to {
			transform: translateX(100%);
		}
	}
	animation: ${({ closing }) =>
		closing
			? `slideOut ${SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME}ms ease-out forwards`
			: `slideIn ${SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME}ms ease-out forwards`};
	position: fixed;
	height: ${({ hasPromotionBanner }) =>
		hasPromotionBanner
			? 'calc(100% - 8.4rem - 5rem)'
			: 'calc(100% - 8.4rem)'};
	max-height: ${({ hasPromotionBanner }) =>
		hasPromotionBanner
			? 'calc(100% - 8.4rem - 5rem)'
			: 'calc(100% - 8.4rem)'};
	right: 0;
	width: 35.6rem;
	margin-left: auto;
	display: flex;
	flex-direction: column;
	background-color: ${colors.WHITE};
	box-shadow: 0 0 0.1rem rgba(0, 0, 0, 0.1),
		0 0.2rem 0.8rem rgba(0, 0, 0, 0.1);
`;

export const TourHeader = styled.div<{ $isOverflowing?: boolean | null }>`
	padding: 2.4rem;
	display: flex;
	gap: 1.2rem;
	align-items: center;
	.content {
		max-width: 24.586rem;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		${({ $isOverflowing }) =>
			$isOverflowing &&
			`.date-time-subheading {
				line-height: 2rem;
				flex-wrap: wrap;
				.date-time-separator {
					display: none;
				}
				.time-heading {
					margin-left: 2.2rem;
				}
				svg {
					position: relative;
					top: 8px;
				}
				span {
					line-height: 2rem;
					width: 60%;
				}
			}`}
		.tour-name {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
			white-space: nowrap;
			text-overflow: ellipsis;
			overflow: hidden;
		}
	}
	.edit-cta {
		margin-left: auto;
		font-family: ${fonts.HALYARD.TEXT};
		font-weight: 500;
		font-size: 1.4rem;
		color: ${COLORS.TEXT.BEACH};
		cursor: pointer;
	}
`;

export const BottomBar = styled.div<{ hasSeats: boolean; isLoading: boolean }>`
	flex-direction: column;
	padding: 1.6rem 2.4rem 2.4rem;
	gap: 1.6rem;
	display: ${({ hasSeats }) => (hasSeats ? 'flex' : 'none')};
	opacity: ${({ hasSeats }) => (hasSeats ? 1 : 0)};
	z-index: 1;
	box-shadow: 0 -0.2rem 1.2rem 0 #5454541a;
	button {
		background-color: ${colors.PURPS};
		border-radius: 0.8rem;
		padding: ${({ isLoading }) => !isLoading && '1.1rem 2rem 1.3rem'};
		width: 100%;
		height: 4.8rem;
		display: flex;
		justify-content: center;
		cursor: pointer;
		color: ${colors.WHITE};
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)};
		&:hover {
			background-color: darken(${COLORS.PURPS}, 10%);
		}
		&:disabled {
			background-color: ${COLORS.GRAY.G5};
		}
	}

	.price-section {
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
		.desc {
			color: ${COLORS.GRAY.G2};
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}
		.prices {
			display: flex;
			flex-direction: column;
			gap: 0.4rem;
			align-items: flex-end;
			.scratch-price {
				font-family: ${fonts.HALYARD.TEXT};
				font-style: normal;
				font-weight: 300;
				font-size: 1.2rem;
				line-height: 16px;
				color: ${COLORS.GRAY.G3};
				text-decoration: line-through;
			}
			.price {
				color: ${COLORS.GRAY.G2};
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			}
		}
	}
`;
