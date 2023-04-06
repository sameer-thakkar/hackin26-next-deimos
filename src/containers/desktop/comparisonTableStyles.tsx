
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const TableContainer = styled.div`
	display: flex;
	flex-direction: column;
`;

export const TableRow = styled.div`
	display: flex;
	flex-direction: column;
	padding-top: 2.4em;

	&.sticky-wrapper {
		position: sticky;
		padding-bottom: 1.2rem;
		top: -14.4rem;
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
	margin-right: 2.4em;
	width: 38.4em;
	margin-top: 2em;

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
		width: 2.4em;
		height: 2.4em;
	}

	svg.tick-icon {
		width: 1.6em;
		height: 1.6em;
	}

	&.more-details {
		flex-direction: column;
	}

	&.margin-adjust {
		margin-top: 0.8em;
	}
`;

export const TableRowDivider = styled.div`
	margin-top: 2.4em;
	width: 100%;
	height: 0;
	border-bottom: 1px solid ${colors.GREY['E2']};
`;

export const SvgContainer = styled.div`
	width: 1.6em;
	height: 1.6em;
	margin-right: 0.8em;

	&.cancellation-icon {
		width: 2.4em;
		height: 2.4em;
	}
`;

export const BookNowButton = styled.a`
	cursor: pointer;
	&.link-wrapper {
		display: flex;
		justify-content: center;
		align-items: center;
		height: 4.8em;
		width: 100%;
		background: ${colors.PURPS};
		border-radius: 0.8em;
		font-size: 10px;

		&:hover {
			background: ${colors.PURPS_DARK};
		}

		span.link-text {
			color: ${colors.WHITE};
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
			margin-top: -0.2rem;
		}
	}
`;

export const TableText = styled.span`
	&.table-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}

	&.more-details {
		margin-top: -3px;
		margin-right: 0.5714285714em;
	}
`;

export const MoreDetailsSection = styled.div`
	display: flex;
	margin-top: 2.4em;
	justify-content: center;
	align-items: center;
	cursor: pointer;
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
	margin: 0 4.8rem 2.4rem 0;

	.more-dates-block {
		position: relative;

		.calendar-main-wrapper {
			right: 0;
			top: 7rem;
		}
	}

	.comparison-table {
		width: 100%;
	}
`;

export const InclusionsContainer = styled.div`
	display: flex;
	width: 100%;
	margin-bottom: 0.8em;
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
