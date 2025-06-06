/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const PanelWrapper = styled.aside<{ hasPromotionBanner?: boolean }>`
	height: ${({ hasPromotionBanner }) =>
		hasPromotionBanner
			? 'calc(100% - 5.25rem - 3.125rem)'
			: 'calc(100% - 5.25rem)'};
	max-height: ${({ hasPromotionBanner }) =>
		hasPromotionBanner
			? 'calc(100% - 5.25rem - 3.125rem)'
			: 'calc(100% - 5.25rem)'};
	width: 22.25rem;
	padding: 1.5rem;
	margin-left: auto;

	display: flex;
	flex-direction: column;
	position: fixed;
	right: 0;
	height: calc(100% - 5.25rem);
	background-color: ${colors.WHITE};
	box-shadow: 0 0 0.0625rem rgba(0, 0, 0, 0.1),
		0 0.125rem 0.5rem rgba(0, 0, 0, 0.1);
`;

export const TourDescriptor = styled.section`
	height: 5.375rem;
	width: 19.25rem;
	border-radius: 0.5rem;
	padding: 0.75rem;
	border: 0.0625rem solid #e2e2e2;
	display: flex;
	gap: 0.75rem;
	margin-bottom: 1.5rem;
`;

export const TourDescriptorContent = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.375rem;
	height: 3.75rem;
	.experience-name {
		width: 10.625rem;
		white-space: nowrap;
		text-overflow: ellipsis;
		overflow: hidden;
		text-decoration: underline;
		cursor: pointer;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
	}
	.rating-container {
		display: flex;
		align-items: center;
		.product-rating {
			display: flex;
			justify-content: center;
			align-items: center;

			.star-svg {
				margin-right: 0.125rem;
			}

			.rating-count {
				color: ${COLORS.TEXT.HEADOUT_CANDY_1};
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
			}
		}
		.review-count {
			margin-left: 0.25rem;
			color: ${colors.CANDY_1};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		}
	}
	.experience-location {
		width: 10.625rem;
		white-space: nowrap;
		text-overflow: ellipsis;
		overflow: hidden;
		display: flex;
		gap: 0.25rem;
		color: ${colors.GREY.G3};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
	}
`;

export const DateSelection = styled.section<{
	isSingleDate?: boolean;
	isSingleTime?: boolean;
}>`
	margin-bottom: ${({ isSingleDate, isSingleTime }) => {
		switch (true) {
			case isSingleDate && isSingleTime:
				return '0.75rem';
			case !isSingleDate && !isSingleTime:
			case isSingleDate:
				return '1.5rem';
			case isSingleTime:
				return '1.375rem';
		}
	}};
	.heading {
		margin-bottom: 1rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)}
	}
	.date-list-container {
		grid-column-gap: 0.5rem;

		@media (min-width: 768px) and (max-width: 1280px) {
			align-items: center;

			.more-dates-button-wrapper {
				height: 100%;
				span {
					scale: 0.8;
				}
			}
			[data-qa-marker='tour-date-btn'] {
				button {
					height: auto;
					span {
						scale: 0.8;
					}
				}
			}
		}
	}
`;

export const TimeSelection = styled.section`
	.time-slot-skeleton {
		margin-bottom: 0.75rem;
	}
	.heading {
		margin-bottom: 1rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)}
	}
`;

export const SelectDateTitleBlock = styled.div`
	margin-bottom: 1.25rem;
`;
