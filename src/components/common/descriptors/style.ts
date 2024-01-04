import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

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

export const Descriptor = styled.div<{
	$descriptors: number;
}>`
	display: flex;
	align-items: flex-start;
	gap: 0.8rem;

	@media (min-width: 768px) {
		flex-direction: column;
		flex: 0 0 calc(25% - 2.4rem);

		button {
			margin-top: -0.4rem;
		}

		${({ $descriptors }) =>
			$descriptors <= 2 &&
			`
		 	flex-direction: row;

            &:first-child:not(:has(button)) {
                flex: 0 0 28.2rem;
            }

			&:last-child {
				flex: 1;
			}

			&:has(button) {
				button {
					margin-left: 2.4rem;
                    margin-top: 1.2rem;
				}
			}
		`}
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
		h3 {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		}

		p {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
			line-height: 1.4;
			font-size: 1.2rem;
		}
	}

	&.no-subtext {
		align-self: center;
	}

	p {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY_DS['G3']};
	}

	@media (min-width: 768px) {
		&.no-subtext {
			align-self: flex-start;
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

		&.bold-subtext > .descriptor-text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
			font-size: 1.5rem;
		}
	}
`;

export const DescriptorTitle = styled.h3`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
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
					border-bottom: 1px solid ${colors.GREY_DS.G6};
					${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
					color: ${colors.GREY_DS.G2};
				}
				tbody {
					padding: 1.6rem 2.4rem 2.4rem;
				}
			}
		}
	}
`;
