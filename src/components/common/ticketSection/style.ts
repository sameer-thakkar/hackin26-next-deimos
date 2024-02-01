import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const TicketContainer = styled.div`
	.grid-container {
		display: grid;
		justify-items: start;
		gap: 1.6rem;
		grid-template-columns: repeat(4, minmax(0, 1fr));

		.text-ticket {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)};
			color: ${colors.GREY_DS.G2};
		}

		.ticket-name {
			font-family: halyard-text;
			font-size: 0.8rem;
			line-height: 0.8rem;
			color: ${colors.GREY_DS.G2};
			font-weight: 400;
			margin-top: 0.4rem;
			letter-spacing: 0px;
			text-transform: uppercase;
			display: flex;
			justify-content: center;
			word-break: break-word;
		}

		.text-ticket-container {
			display: flex;
			flex-direction: column;
			align-items: start;

			.text-ticket {
				word-wrap: break-word;
				max-width: 13rem;
			}

			.ticket-name {
				align-self: center;
			}
		}

		.barcode {
			grid-column: span 1.5 / span 1.5;
		}

		.grid-element {
			.qr-container {
				.qr-ticket-type {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
					color: ${colors.GREY_DS.G2};
					margin-top: -14px;
					word-break: break-word;
				}
			}
			.text-center {
				display: flex;
				justify-content: center;
			}
		}

		.disney-font-size {
			font-size: 0.9rem;
		}
	}

	.disable-a {
		pointer-events: none;
	}

	.dummy-blur {
		-webkit-filter: blur(0.3rem);
		-moz-filter: blur(0.3rem);
		-o-filter: blur(0.3rem);
		-ms-filter: blur(0.3rem);
		filter: blur(0.3rem);
	}

	.grid-container.external {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.6rem;

		.button-container {
			display: flex;
			justify-content: center;
			flex-direction: column;
			align-items: center;

			button {
				min-height: 4.4rem;
				width: 26.6rem;
				border-radius: 0.8rem;
				background: ${colors.PURPS};
				gap: 0.8rem;
				padding: 1.1rem 1.6rem 1.3rem 1.6rem;
				color: ${colors.WHITE};
				${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
			}
		}
	}

	.grid-container.barcode {
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0px;
		row-gap: 16px;
	}

	.disney-qr-grid-container {
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}

	.multi-ticket-margin {
		margin-top: 3.2rem;
	}

	.qr-container {
		img {
			height: 11rem;
			width: 11rem;
			margin: auto;
		}
	}

	.bar-img-container {
		img {
			height: auto;
			width: 17.2rem;
		}
	}

	@media only screen and (max-width: 640px) {
		.grid-container {
			justify-items: center;

			.text-ticket {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
				color: ${colors.GREY_DS.G2};
			}

			.text-ticket-container {
				align-items: center;

				.text-ticket {
					word-wrap: normal;
					max-width: fit-content;
				}
			}

			.grid-element {
				.qr-container {
					.qr-ticket-type {
						${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
					}
					img {
						height: 20rem;
						width: 20rem;
					}
				}

				.ticket-name.qr {
					${getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE_LARGE)};
				}
			}
		}

		.grid-container,
		.grid-container.barcode,
		.grid-container.external {
			gap: 3.2rem;
			grid-template-columns: repeat(1, minmax(0, 1fr));
		}

		.grid-container.qrcode {
			gap: 0.4rem;
		}

		.grid-container.external {
			gap: 1.6rem;
		}

		.grid-container.external {
			.button-container {
				button {
					width: 32.7rem;
					height: auto;
					padding: 1.1rem 1.6rem 1.3rem 1.6rem;
				}
			}
		}

		.bar-img-container {
			img {
				height: auto;
				width: 32.7rem;
			}
		}
	}

	@media print {
		.grid-container.external {
			display: none;
		}
	}
`;
