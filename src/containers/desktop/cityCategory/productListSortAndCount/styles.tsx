/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledProductListSortAndCountContainer = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	width: 100%;

	.product-count-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		color: ${Colors.GREY['66']};
	}

	.city-name {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		color: ${Colors.GREY['66']};
	}

	.filters-section-container {
		height: 2.25rem;
		display: flex;
		justify-content: center;
		align-items: center;
		background: ${Colors.WHITE};
		box-shadow: 0 0.625rem 1.25rem rgba(0, 0, 0, 0.2);
		border-radius: 0.375rem;
		z-index: 1;
		padding: 0 0.75rem;
	}

	.filters-text {
		color: ${Colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
	}

	.sort-icon {
		margin: 0.1875rem 0 0 0.375rem;
		width: 0.75rem;
		height: 0.75rem;
	}
`;
