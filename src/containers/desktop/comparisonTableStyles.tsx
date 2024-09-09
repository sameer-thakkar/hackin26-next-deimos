/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const TableContainer = styled.div`
	display: flex;
	flex-direction: column;
`;

export const TableRow = styled.div`
	display: flex;
	flex-direction: column;
	padding-top: 1.5rem;

	&.sticky-wrapper {
		position: sticky;
		padding-bottom: 0.75rem;
		top: -9rem;
		z-index: 99;
		background: ${colors.WHITE};
	}
`;

export const TableRowSection = styled.div`
	display: flex;

	.product-page-link {
		font-size: 10px;
	}
`;

export const RowHeading = styled.span`
	&.row-heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY['44']};
	}
`;

export const TableRowElement = styled.div`
	display: flex;
	margin-right: 1.5rem;
	width: 24rem;
	margin-top: 1.25rem;

	&.inclusions {
		align-items: flex-start;
		flex-direction: column;
		justify-content: flex-start;
	}

	&.no-margin-right {
		margin-right: 0;
	}

	&.no-heading-element {
		margin-top: 0;
	}

	svg.cancellation-icon {
		width: 1.5rem;
		height: 1.5rem;
	}

	svg.tick-icon {
		width: 1rem;
		height: 1rem;
	}

	&.more-details {
		flex-direction: column;
	}

	&.margin-adjust {
		margin-top: 0.5rem;
	}
`;

export const TableRowDivider = styled.div`
	margin-top: 1.5rem;
	width: 100%;
	height: 0;
	border-bottom: 1px solid ${colors.GREY['E2']};
`;

export const SvgContainer = styled.div`
	width: 1rem;
	height: 1rem;
	margin-right: 0.5rem;

	&.cancellation-icon {
		width: 1.5rem;
		height: 1.5rem;
	}
`;

export const TableText = styled.span`
	&.table-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}

	&.more-details {
		margin-top: -3px;
		margin-right: 0.3571rem;
	}
`;

export const MoreDetailsSection = styled.div`
	margin-top: 1.5rem;

	a {
		display: flex;
		justify-content: center;
		align-items: center;
	}
`;

export const AvailabilityContainer = styled.div`
	display: flex;
	flex-direction: column;
	flex: 1;
	width: 100%;
`;

export const AvailabilitySection = styled.div`
	display: flex;
	flex: 1;
	justify-content: space-between;
	margin: 0 3rem 1.5rem 0;

	.more-dates-block {
		position: relative;

		.calendar-main-wrapper {
			right: 0;
			top: 4.375rem;
		}
	}

	.comparison-table {
		width: 100%;
	}
`;

export const InclusionsContainer = styled.div`
	display: flex;
	width: 100%;
	margin-bottom: 0.5rem;
	align-items: center;

	.table-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}

	.table-text.a {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}
`;
