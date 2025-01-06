/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { css } from '@headout/pixie/css';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const TicketContainer = styled.div`
	.grid-container {
		margin-top: 8px;
		display: grid;
		justify-items: start;
		gap: 1rem;
		grid-template-columns: repeat(4, minmax(0, 1fr));

		.text-ticket {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)};
			color: ${colors.GREY_DS.G2};
		}

		.ticket-name {
			font-family: halyard-text;
			font-size: 0.5rem;
			line-height: 0.5rem;
			color: ${colors.GREY_DS.G2};
			font-weight: 400;
			margin-top: 0.25rem;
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
				max-width: 8.125rem;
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
			font-size: 0.5625rem;
		}
	}

	.pdf-container {
		margin-top: 1rem;
	}

	.disable-a {
		pointer-events: none;
	}

	.dummy-blur {
		-webkit-filter: blur(0.1875rem);
		-moz-filter: blur(0.1875rem);
		-o-filter: blur(0.1875rem);
		-ms-filter: blur(0.1875rem);
		filter: blur(0.1875rem);
	}

	.grid-container.external {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem;

		.button-container {
			display: flex;
			justify-content: center;
			flex-direction: column;
			align-items: center;

			button {
				min-height: 2.75rem;
				width: 16.625rem;
				border-radius: 0.5rem;
				background: ${colors.PURPS};
				gap: 0.5rem;
				padding: 0.6875rem 1rem 0.8125rem 1rem;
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
		margin-top: 2rem;
	}

	.qr-container {
		img {
			height: 6.875rem;
			width: 6.875rem;
			margin: auto;
		}
	}

	.bar-img-container {
		img {
			height: auto;
			width: 10.75rem;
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
						height: 12.5rem;
						width: 12.5rem;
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
			gap: 2rem;
			grid-template-columns: repeat(1, minmax(0, 1fr));
		}

		.grid-container.qrcode {
			gap: 0.25rem;
		}

		.grid-container.external {
			gap: 1rem;
		}

		.grid-container.external {
			.button-container {
				button {
					width: 20.4375rem;
					height: auto;
					padding: 0.6875rem 1rem 0.8125rem 1rem;
				}
			}
		}

		.bar-img-container {
			img {
				height: auto;
				width: 20.4375rem;
			}
		}
	}

	@media print {
		.grid-container.external {
			display: none;
		}
	}
`;

export const protectedTicketTextOverlayStyle = css({
	backgroundColor: 'semantic.surface.dark.black',
	paddingY: 'space.12',
	paddingX: 'space.24',
	textStyle: 'Semantics/Subheading/Small',
	borderRadius: 'radius.8',
	color: 'white',
	width: 'max-content',
	position: 'absolute',
	top: '50%',
	left: '50%',
	transform: 'translate(-50%, -50%)',
});
