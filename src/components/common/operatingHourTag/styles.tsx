import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledOhRhContainer = styled.div`
	display: flex;
	flex-direction: column;
	gap: 1.6rem;
	@media (min-width: 768px) {
		flex-direction: row;
		gap: 2.4rem;
	}
`;

export const StyledOperatingHoursTag = styled.div`
	display: flex;
	flex-direction: row;
	gap: 0.8rem;
	cursor: pointer;
`;

export const StyledOperatingHoursTagIcon = styled.div<{
	$background: string;
}>`
	height: 3.2rem;
	width: 3.2rem;
	border-radius: 0.6rem;
	padding: 0.8rem;
	background-color: ${({ $background }) => $background};
	display: flex;
	align-items: center;
	justify-content: center;

	svg {
		height: 1.6rem;
		width: 1.6rem;
	}

	@media only screen and (min-width: 768px), print {
		height: 3.6rem;
		width: 3.6rem;

		svg {
			height: 2rem;
			width: 2rem;
		}
	}
`;

export const StyledOperatingHoursTagContent = styled.div<{
	$labelColor: string;
}>`
	display: flex;
	flex-direction: column;
	justify-content: center;
	gap: 0.2rem;

	.status {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 0.2rem;

		&-text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
			color: ${({ $labelColor }) => $labelColor};
		}

		&-icon {
			height: 1.2rem;
			width: 1.2rem;
			margin-top: 0.2rem;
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
				margin-top: 0.1rem;
			}
		}
	}
`;

export const StyledDrawerContainer = styled.div`
	tbody {
		padding: 2.4rem 2.4rem 3.2rem;

		tr {
			gap: 4.8rem;

			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
			&.active {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
			}

			td {
				&:last-child {
					.last-entry-time {
						margin-top: 0.2rem;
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
		padding: 1.6rem;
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
			padding: 0.5rem 0 0.5rem 0.5rem;
		}
	}
`;

export const ModalWrapper = styled.div`
	.core-modal-container {
		background: rgba(0, 0, 0, 0.4);

		.core-modal-content {
			min-width: auto;
			min-height: auto;
			border-radius: 0.8rem;

			.operating-hours-modal {
				.modal-header {
					display: flex;
					justify-content: space-between;
					align-items: center;
					padding: 1.2rem 2.4rem;
					border-bottom: 1px solid ${Colors.GREY.E2};
					${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
					color: ${Colors.GREY_DS.G2};
				}

				.modal-heading-container {
					display: flex;
					flex-direction: column;
					gap: 0.4rem;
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
					padding: 1.6rem 2.4rem 2.4rem;
				}
			}
		}
	}
`;

export const StyledRecommendedDurationTag = styled.div`
	display: flex;
	flex-direction: row;
	gap: 0.8rem;
`;
