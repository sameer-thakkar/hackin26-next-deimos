import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const PanelWrapper = styled.aside<{ hasPromotionBanner?: boolean }>`
	height: ${({ hasPromotionBanner }) =>
		hasPromotionBanner
			? 'calc(100% - 8.4rem - 5rem)'
			: 'calc(100% - 8.4rem)'};
	max-height: ${({ hasPromotionBanner }) =>
		hasPromotionBanner
			? 'calc(100% - 8.4rem - 5rem)'
			: 'calc(100% - 8.4rem)'};
	width: 35.6rem;
	padding: 2.4rem;
	margin-left: auto;

	display: flex;
	flex-direction: column;
	position: fixed;
	right: 0;
	height: calc(100% - 8.4rem);
	background-color: ${colors.WHITE};
	box-shadow: 0 0 0.1rem rgba(0, 0, 0, 0.1),
		0 0.2rem 0.8rem rgba(0, 0, 0, 0.1);
`;

export const TourDescriptor = styled.section`
	height: 8.6rem;
	width: 30.8rem;
	border-radius: 0.8rem;
	padding: 1.2rem;
	border: 0.1rem solid #e2e2e2;
	display: flex;
	gap: 1.2rem;
	margin-bottom: 2.4rem;
`;

export const TourDescriptorContent = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.6rem;
	height: 6rem;
	.experience-name {
		width: 17rem;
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
				margin-right: 0.2rem;
			}

			.rating-count {
				color: ${COLORS.TEXT.HEADOUT_CANDY_1};
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
			}
		}
		.review-count {
			margin-left: 0.4rem;
			color: ${COLORS.GRAY.G3};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		}
	}
	.experience-location {
		width: 17rem;
		white-space: nowrap;
		text-overflow: ellipsis;
		overflow: hidden;
		display: flex;
		gap: 0.4rem;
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
				return '1.2rem';
			case !isSingleDate && !isSingleTime:
			case isSingleDate:
				return '2.4rem';
			case isSingleTime:
				return '2.2rem';
		}
	}};
	.heading {
		margin-bottom: 1.6rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)}
	}
	.date-list-container {
		grid-column-gap: 0.8rem;
	}
`;

export const TimeSelection = styled.section`
	.time-slot-skeleton {
		margin-bottom: 1.2rem;
	}
	.heading {
		margin-bottom: 1.6rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)}
	}
`;

export const SelectDateTitleBlock = styled.div`
	margin-bottom: 2rem;
`;
