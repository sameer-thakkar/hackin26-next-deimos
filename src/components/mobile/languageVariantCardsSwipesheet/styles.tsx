import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const VariantListWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 1.2rem;
	padding-bottom: 3.6rem;
`;

export const VariantCardWrapper = styled.div<{
	isSelected: boolean;
	isUnavailable: boolean;
}>`
	border-radius: 1.2rem;
	border: 0.1rem solid
		${({ isSelected }) =>
			isSelected ? COLORS.BRAND_COLORS.PURPS : COLORS.GRAY.G6};
	display: flex;
	justify-content: space-between;
	flex-direction: column;
	overflow: hidden;
	.tour-name {
		margin: 1.2rem 1.2rem 1.6rem;
		display: flex;
		gap: 2.4rem;
		span {
			color: ${({ isUnavailable }) =>
				isUnavailable ? COLORS.GRAY.G4 : COLORS.GRAY.G2};
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)}
		}
		.sold-out-label {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)}
			color: ${COLORS.GRAY.G4};
			margin-left: auto;
			white-space: nowrap;
		}
	}
	.closest-availability {
		margin: 0.4rem 1.2rem 1.2rem;
		cursor: pointer;
		display: flex;
		align-items: end;
		gap: 0.4rem;
		span {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
			text-decoration: underline;
			color: ${COLORS.TEXT.PEACHY_ORANGE_3};
		}
	}
`;

export const VariantBody = styled.div<{ isAvailable?: boolean }>`
	margin: 0 1.2rem 1.2rem;
	height: 3.4rem;
	display: flex;
	justify-content: space-between;
	align-items: end;
	button {
		white-space: nowrap;
		&:hover,
		&:active {
			background-color: ${({ isAvailable }) =>
				isAvailable ? COLORS.PURPS_LEVEL[10] : 'transparent'};
		}
	}
`;

export const VariantBodyLeftGroup = styled.div<{ unavailable?: boolean }>`
	display: flex;
	flex-direction: column;
	gap: 0.2rem;
	align-items: start;
	gap: 0.4rem;
	.sold-out {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		color: ${COLORS.GRAY.G2};
	}
	.scratch-price {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		color: ${COLORS.GRAY.G4};
		.scratch {
			text-decoration: line-through;
		}
	}
	.price-composition {
		display: flex;
		gap: 0.8rem;
		align-items: center;
		.save-booster-tag {
			font-family: ${fonts.HALYARD.TEXT};
			font-size: 1rem;
			font-weight: 400;
			line-height: 1.2rem;
			letter-spacing: 0.02rem;
			border-radius: 0.2rem;
			padding: 0 0.4rem 0.2rem;
			color: ${COLORS.BRAND_COLORS.WHITE};
			background-color: ${COLORS.TEXT.OKAY_GREEN_3};
		}
		.price {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
			color: ${({ unavailable }) => {
				if (unavailable) return COLORS.GRAY.G4;
				return COLORS.GRAY.G2;
			}};
			@media (max-width: 768px) {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
			}
		}
	}
`;

export const ReadMoreSection = styled.div<{ isReadMoreOpen?: boolean }>`
	background-color: ${COLORS.GRAY.G8};
	padding: 1.2rem;
	display: flex;
	flex-direction: column;
	max-height: ${({ isReadMoreOpen }) => (isReadMoreOpen ? '40rem' : '4rem')};
	overflow: hidden;
	transition: max-height 300ms cubic-bezier(0.7, 0, 0.3, 1);
	.heading-wrapper {
		display: flex;
		justify-content: space-between;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
		color:${COLORS.GRAY.G3};
		svg {
			width: 1.2rem;
			height: 1.2rem;
			transition: transform 300ms cubic-bezier(0.7, 0, 0.3, 1);
		}
	}
	.read-more-content {
		color: ${COLORS.GRAY.G3};
		ul {
			list-style: square;
		}
		ul li {
			margin: 0 !important;
			${getFontDetailsByLabel(TYPE_LABELS.LIST_REGULAR)}
			&::marker {
				font-size: 1rem !important;
				color: ${COLORS.GRAY.G3} !important;
			}
		}
	}
`;
