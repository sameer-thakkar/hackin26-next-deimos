/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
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
			? 'calc(100% - 5.25rem - 3.125rem)'
			: 'calc(100% - 5.25rem)'};
	max-height: ${({ hasPromotionBanner }) =>
		hasPromotionBanner
			? 'calc(100% - 5.25rem - 3.125rem)'
			: 'calc(100% - 5.25rem)'};
	right: 0;
	width: 22.25rem;
	margin-left: auto;
	display: flex;
	flex-direction: column;
	background-color: ${colors.WHITE};
	box-shadow: 0 0 0.0625rem rgba(0, 0, 0, 0.1),
		0 0.125rem 0.5rem rgba(0, 0, 0, 0.1);
`;

export const TourHeader = styled.div<{ $isOverflowing?: boolean | null }>`
	padding: 1.5rem;
	display: flex;
	gap: 0.75rem;
	align-items: center;
	.content {
		max-width: 15.3662rem;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		${({ $isOverflowing }) =>
			$isOverflowing &&
			`.date-time-subheading {
                line-height: 1.25rem;
                flex-wrap: wrap;
                .date-time-separator {
                    display: none;
                }
                .time-heading {
                    margin-left: 1.375rem;
                }
                svg {
                    position: relative;
                    top: 8px;
                }
                span {
                    line-height: 1.25rem;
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
		font-size: 0.875rem;
		color: ${COLORS.TEXT.BEACH};
		cursor: pointer;
	}
`;

export const BottomBar = styled.div<{ hasSeats: boolean; isLoading: boolean }>`
	flex-direction: column;
	padding: 1rem 1.5rem 1.5rem;
	gap: 1rem;
	display: ${({ hasSeats }) => (hasSeats ? 'flex' : 'none')};
	opacity: ${({ hasSeats }) => (hasSeats ? 1 : 0)};
	z-index: 1;
	box-shadow: 0 -0.125rem 0.75rem 0 #5454541a;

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
			gap: 0.25rem;
			align-items: flex-end;
			.scratch-price {
				font-family: ${fonts.HALYARD.TEXT};
				font-style: normal;
				font-weight: 300;
				font-size: 0.75rem;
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
