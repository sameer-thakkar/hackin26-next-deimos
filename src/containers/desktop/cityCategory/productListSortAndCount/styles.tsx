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
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${Colors.GREY['66']};
	}

	.city-name {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		color: ${Colors.GREY['66']};
	}

	.filters-section-container {
		height: 3.6rem;
		display: flex;
		justify-content: center;
		align-items: center;
		background: ${Colors.WHITE};
		box-shadow: 0 1rem 2rem rgba(0, 0, 0, 0.2);
		border-radius: 0.6rem;
		z-index: 1;
		padding: 0 1.2rem;
	}

	.filters-text {
		color: ${Colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
	}

	.sort-icon {
		margin: 0.3rem 0 0 0.6rem;
		width: 1.2rem;
		height: 1.2rem;
	}
`;
