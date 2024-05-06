import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const LongDescriptorsWrapper = styled.div`
	.combo-popup-content .core-popup-slide-body {
		height: 54rem;
	}
`;

export const DescriptorsWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 1.6rem;
	margin: 1.2rem 0;

	@media (min-width: 768px) {
		flex-direction: row;
		flex-wrap: wrap;
		gap: 2.4rem;
		margin: 2.4rem 0;
	}
`;

export const Descriptor = styled.div`
	display: flex;
	align-items: flex-start;
	gap: 0.8rem;

	@media (max-width: 767px) {
		&.is-combo {
			display: grid;
			grid-template-columns: auto 1fr;
			grid-template-areas:
				'icon info'
				'icon action';

			.descriptor {
				&-icon {
					grid-area: icon;
				}

				&-info {
					grid-area: info;

					&.no-subtext {
						margin-top: 1rem;
					}
				}

				&-action {
					grid-area: action;
					margin-top: -0.4rem;
					margin-left: 0;
				}
			}
		}
	}

	@media (min-width: 768px) {
		flex: 0 0 calc(50% - 2.4rem);

		&:has(button) > button {
			margin: 1.2rem 2.4rem 0 auto;
		}

		&.is-combo {
			.descriptor-info {
				margin-top: 1rem;
			}
		}
	}
`;

export const IconWrapper = styled.div<{ $backgroundColor: string }>`
	background: ${({ $backgroundColor }) => $backgroundColor};
	border-radius: 0.6rem;
	width: 3.6rem;
	height: 3.6rem;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-top: 0.2rem;

	svg {
		height: 2rem;
		width: 2rem;
	}
`;

export const InfoWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.4rem;

	&.bold-subtext {
		.descriptor {
			&-label {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			}

			&-text {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
			}
		}
	}

	&.no-subtext {
		align-self: center;
	}

	.descriptor-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY_DS['G3']};
	}

	@media (min-width: 768px) {
		&.no-subtext {
			align-self: flex-start;
			margin-top: 0.8rem;
		}

		h3 {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		}

		&.reversed-column {
			flex-direction: column-reverse;
			p {
				${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)};
				color: ${colors.GREY_DS['G3']};
			}
		}

		&.bold-subtext {
			.descriptor {
				&-label {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
				}

				&-text {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
					color: ${colors.GREY_DS['G2']};
				}
			}
		}
	}
`;

export const DescriptorTitle = styled.h3`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
`;

export const DescriptorActionTitle = styled.button<{ $labelColor?: string }>`
	display: flex;
	align-items: center;
	gap: 0.2rem;
	margin-bottom: -0.2rem;

	.descriptor {
		&-label {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
			${({ $labelColor }) => $labelColor && `color: ${$labelColor};`}
		}

		&-icon {
			margin-top: 0.2rem;
		}
	}

	@media only screen and (min-width: 768px) {
		.descriptor-label {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		}
	}
`;

export const DescriptorAction = styled.button`
	flex-shrink: 0;
	display: flex;
	gap: 0.4rem;
	align-items: center;
	justify-content: space-between;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	color: ${colors.PURPS};
	margin-left: auto;
	align-self: center;

	svg {
		margin-top: 0.2rem;
		path {
			stroke: ${colors.PURPS};
		}
	}

	@media (min-width: 768px) {
		margin-left: 0;
		align-self: start;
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
					border-bottom: 0.1rem solid ${colors.GREY_DS.G6};
					${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
					color: ${colors.GREY_DS.G2};
				}

				.modal-tabs {
					display: flex;
					gap: 2.4rem;
					border-bottom: 0.1rem solid ${colors.GREY_DS.G6};
					padding: 0 2.4rem;

					.modal-tab-item {
						padding-bottom: 0.8rem;
						border-bottom: 0.1rem solid transparent;
						margin-bottom: -0.1rem;
						color: ${colors.GREY_DS.G3};
						${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)}
						transition: border-bottom ease-in-out 0.3s;

						&.selected {
							color: ${colors.GREY['22']};
							border-bottom: 0.1rem solid ${colors.GREY['22']};
						}
					}
				}

				.oh-dweb-tbody {
					padding: 1.6rem 2.4rem 2.4rem;
				}

				&.is-combo {
					.modal-header {
						padding: 1.2rem 2.4rem 1.6rem 2.4rem;
						border-bottom: none;
					}

					.oh-dweb-tbody {
						padding: 2.4rem;
					}
				}
			}
		}
	}
`;

// Combo Table Styles
export const ComboMwebDrawerContainer = styled.div`
	.oh-mweb-tbody {
		padding: 2.4rem 2.4rem 3.2rem;

		.oh-mweb-tr {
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
		padding: 1.6rem 2.4rem 0 1.6rem;
		color: ${colors.GREY_DS.G2};
		.oh-name {
			color: ${colors.GREY['22']};
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}
		.close-btn {
			padding: 0.5rem 0 0.5rem 0.5rem;
		}
	}

	.drawer-tabs {
		display: flex;
		align-items: center;
		padding: 1.6rem 2.4rem 0 1.6rem;
		border-bottom: 1px solid ${colors.GREY.E2};
		gap: 1.6rem;
	}

	.drawer-tab-item {
		color: ${colors.GREY_DS.G3};
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		padding-bottom: 0.8rem;
		border-bottom: 0.1rem solid transparent;
		margin-bottom: -0.1rem;
		transition: border-bottom ease-in-out 0.3s;

		&.selected {
			color: ${colors.GREY_DS.G2};
			border-bottom: 1px solid ${colors.GREY_DS.G2};
		}
	}
`;

export const SingleMwebDrawerContainer = styled.div`
	.oh-mweb-tbody {
		padding: 2.4rem 2.4rem 3.2rem;

		.oh-mweb-tr {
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
		padding: 1.6rem 2.4rem;
		border-bottom: 1px solid ${colors.GREY.E2};
		color: ${colors.GREY_DS.G2};
		.poi-name {
			color: ${colors.GREY_DS.G3};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		}
		.oh-name {
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}
		.close-btn {
			padding: 0.5rem 0 0.5rem 0.5rem;
		}
	}
`;
