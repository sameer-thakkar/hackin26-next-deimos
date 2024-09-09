/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledOhRhContainer = styled.div`
	display: flex;
	flex-direction: column;
	gap: 1rem;
	@media (min-width: 768px) {
		flex-direction: row;
		gap: 1.5rem;
	}
`;

export const StyledOperatingHoursTag = styled.div`
	display: flex;
	flex-direction: row;
	gap: 0.5rem;
	cursor: pointer;
`;

export const StyledOperatingHoursTagIcon = styled.div<{
	$background: string;
}>`
	height: 2rem;
	width: 2rem;
	border-radius: 0.375rem;
	padding: 0.5rem;
	background-color: ${({ $background }) => $background};
	display: flex;
	align-items: center;
	justify-content: center;

	svg {
		height: 1rem;
		width: 1rem;
	}

	@media only screen and (min-width: 768px), print {
		height: 2.25rem;
		width: 2.25rem;

		svg {
			height: 1.25rem;
			width: 1.25rem;
		}
	}
`;

export const StyledOperatingHoursTagContent = styled.div<{
	$labelColor: string;
}>`
	display: flex;
	flex-direction: column;
	justify-content: center;
	gap: 0.125rem;

	.status {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 0.125rem;

		&-text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
			color: ${({ $labelColor }) => $labelColor};
		}

		&-icon {
			height: 0.75rem;
			width: 0.75rem;
			margin-top: 0.125rem;
		}

		&-subtext {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
			color: ${Colors.GREY['66']};
		}
	}

	@media only screen and (min-width: 768px), print {
		.status {
			&-text {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
			}

			&-subtext {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
			}

			&-icon {
				margin-top: 0.0625rem;
			}
		}
	}
`;

export const StyledDrawerContainer = styled.div`
	tbody {
		padding: 1.5rem 1.5rem 2rem;

		tr {
			gap: 3rem;

			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
			&.active {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
			}

			td {
				&:last-child {
					.last-entry-time {
						margin-top: 0.125rem;
						${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
					}
				}
			}
		}
	}

	.drawer-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1rem;
		border-bottom: 1px solid ${Colors.GREY.E2};
		color: ${Colors.GREY_DS.G2};

		.poi-name {
			color: ${Colors.GREY_DS.G3};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		}

		.oh-name {
			color: ${Colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}

		.close-btn {
			padding: 0.3125rem 0 0.3125rem 0.3125rem;
		}
	}
`;

export const ModalWrapper = styled.div`
	.core-modal-container {
		background: rgba(0, 0, 0, 0.4);

		.core-modal-content {
			min-width: auto;
			min-height: auto;
			border-radius: 0.5rem;

			.operating-hours-modal {
				.modal-header {
					display: flex;
					justify-content: space-between;
					align-items: center;
					padding: 0.75rem 1.5rem;
					border-bottom: 1px solid ${Colors.GREY.E2};
					${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
					color: ${Colors.GREY_DS.G2};
				}

				.modal-heading-container {
					display: flex;
					flex-direction: column;
					gap: 0.25rem;
				}

				.collection-name {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
					color: ${Colors.GREY['44']};
				}

				.modal-heading {
					${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
					color: ${Colors.GREY['44']};
				}

				tbody {
					padding: 1rem 1.5rem 1.5rem;
				}
			}
		}
	}
`;

export const StyledRecommendedDurationTag = styled.div`
	display: flex;
	flex-direction: row;
	gap: 0.5rem;
`;
