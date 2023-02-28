/* eslint-disable @next/next/no-img-element */
import React from 'react';
import { LineDivider } from '../commonStyles';
import Conditional from 'Components/common/conditional';
import { strings } from 'Constants/strings';
import LP from '../../localizedTags/localizedParagraph';
import classNames from 'classnames';
import styled from 'styled-components';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { getFontDetailsByLabel } from '@headout/aer';

const TicketContainer = styled.div`
	.grid-container {
		display: grid;
		justify-items: start;
		gap: 16px;
		grid-template-columns: repeat(4, minmax(0, 1fr));

		.text-ticket {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)};
			color: ${colors.GREY_DS.G2};
		}

		.ticket-name {
			font-family: halyard-text;
			font-size: 8px;
			line-height: 8px;
			color: ${colors.GREY_DS.G2};
			font-weight: 400;
			margin-top: 4px;
			letter-spacing: 0px;
			text-transform: uppercase;
			display: flex;
			justify-content: center;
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
				position: relative;
				.qr-ticket-type {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
					color: ${colors.GREY_DS.G2};
					position: absolute;
					top: 78%;
					left: 50%;
					-webkit-transform: translateX(-50%);
					transform: translateX(-50%);
				}
			}
			.text-center {
				display: flex;
				justify-content: center;
			}
		}
	}

	.disable-a {
		pointer-events: none;
	}

	.dummy-blur {
		-webkit-filter: blur(3px);
		-moz-filter: blur(3px);
		-o-filter: blur(3px);
		-ms-filter: blur(3px);
		filter: blur(3px);
	}

	.grid-container.external {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 16px;

		.button-container {
			display: flex;
			justify-content: center;
			flex-direction: column;
			align-items: center;

			button {
				min-height: 44px;
				width: 266px;
				border-radius: 8px;
				background: ${colors.PURPS};
				gap: 8px;
				padding: 11px 16px 13px 16px;
				color: ${colors.WHITE};
				${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
			}
		}
	}

	.grid-container.barcode {
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 24px;
	}

	.multi-ticket-margin {
		margin-top: 32px;
	}

	.qr-container {
		img {
			height: 110px;
			width: 110px;
		}
	}

	.bar-img-container {
		img {
			height: 50px;
			width: 172px;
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
					.ticket-name {
						${getFontDetailsByLabel(
							TYPE_LABELS.MISC_OVERLINE_LARGE,
						)};
					}

					.qr-ticket-type {
						${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
					}
					img {
						height: 200px;
						width: 200px;
					}
				}
			}
		}

		.grid-container,
		.grid-container.barcode,
		.grid-container.external {
			gap: 32px;
			grid-template-columns: repeat(1, minmax(0, 1fr));
		}

		.grid-container.qrcode {
			gap: 4px;
		}

		.grid-container.external {
			gap: 16px;
		}

		.grid-container.external {
			.button-container {
				button {
					width: 327px;
					height: 48px;
					padding: 11px 16px 13px 16px;
				}
			}
		}

		.bar-img-container {
			img {
				height: 94px;
				width: 327px;
			}
		}
	}

	@media print {
		.grid-container.external {
			display: none;
		}
	}
`;

export default function TicketSection({
	ticketType,
	multipleTickets,
	isDummy,
}) {
	const { pdf, qr, barcode, text } = ticketType;
	return (
		<TicketContainer>
			<div>
				<Conditional if={pdf?.length >= 1}>
					<div
						className={classNames({
							'grid-container': true,
							external: true,
							'dummy-blur': isDummy,
						})}
					>
						{pdf.map((ticket, idx) => (
							<div className='grid-element' key={`pdf-${idx}`}>
								<div className='button-container'>
									<a
										className={classNames({
											'w-full': true,
											'disable-a': isDummy,
										})}
										href={ticket.url}
										target='_blank'
										rel='noopener noreferrer'
									>
										<button>{`${
											strings.VOUCHER_DOWNLOAD_TICKETS
										} ${ticket.name ? ticket.name : ''} ${
											pdf?.length > 1 ? idx + 1 : ''
										}`}</button>
									</a>
								</div>
							</div>
						))}
					</div>
				</Conditional>
				<Conditional if={multipleTickets}>
					<div>
						<LineDivider />
						<LP className='ticket-subheading'>
							{strings.VOUCHER_SCAN_CODES}
						</LP>
					</div>
				</Conditional>
			</div>

			<Conditional if={qr?.length >= 1}>
				<div
					className={classNames({
						'grid-container': true,
						qrcode: true,
						'dummy-blur': isDummy,
					})}
				>
					{qr.map((ticket, idx) => (
						<div className='grid-element' key={`qr-${idx}`}>
							<div className='qr-container'>
								<img
									width='100%'
									height='100%'
									src={ticket.url}
									alt='qrCode'
								/>
								<div className='qr-ticket-type text-center'>
									{ticket.id}
								</div>
								{ticket.name && (
									<div className='ticket-name text-center'>
										{ticket.name}
									</div>
								)}
							</div>
						</div>
					))}
				</div>
			</Conditional>
			<Conditional if={barcode?.length >= 1}>
				<div
					className={classNames({
						'grid-container': true,
						barcode: true,
						'multi-ticket-margin':
							multipleTickets || qr?.length >= 1,
						'dummy-blur': isDummy,
					})}
				>
					{barcode.map((ticket, idx) => (
						<div className='grid-element' key={`bar-${idx}`}>
							<div className='bar-img-container'>
								<img
									src={ticket.url}
									alt='barCode'
									width='100%'
									height='100%'
								/>
							</div>
							{ticket.name && (
								<div className='ticket-name text-center'>
									{ticket.name}
								</div>
							)}
						</div>
					))}
				</div>
			</Conditional>
			<Conditional if={text?.length >= 1}>
				<div
					className={classNames({
						'grid-container': true,
						'multi-ticket-margin': multipleTickets,
						'dummy-blur': isDummy,
					})}
				>
					{text.map((ticket, idx) => (
						<div className='grid-element' key={`text-${idx}`}>
							<div className='text-ticket-container'>
								<div className='text-ticket'>{ticket.id}</div>
								<div className='ticket-name'>{ticket.name}</div>
							</div>
						</div>
					))}
				</div>
			</Conditional>
		</TicketContainer>
	);
}
