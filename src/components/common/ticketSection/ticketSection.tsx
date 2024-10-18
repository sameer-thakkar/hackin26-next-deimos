/* eslint-disable @next/next/no-img-element */
import React from 'react';
import classNames from 'classnames';

import Conditional from 'Components/common/conditional';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { LineDivider } from 'Components/common/vouchers/commonStyles';

import { strings } from 'Constants/strings';

import { ETourType } from '../vouchers/voucher/interface';

import { TicketContainer } from './style';

interface ITicketSection {
	ticketType: {
		qr: any;
		barcode: any;
		text: any;
		pdf: any;
	};
	multipleTickets: boolean;
	isDummy: boolean;
	isDisneyVoucher: boolean;
	tourType?: ETourType;
	isChristmasRockettesVoucher?: boolean;
}

export default function TicketSection({
	ticketType,
	multipleTickets,
	isDummy,
	isDisneyVoucher,
	tourType,
	isChristmasRockettesVoucher,
}: ITicketSection) {
	const { pdf, qr, barcode, text } = ticketType;
	const isQRSectionVisible = qr?.length >= 1;
	const isBarcodeSectionVisible = barcode?.length >= 1;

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
						{pdf.map((ticket: any, idx: any) => (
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
										<button>
											{tourType ===
											ETourType.AIRPORT_TRANSFER
												? strings.VOUCHER
														.ACCESS_TRACKING_LINK
												: isChristmasRockettesVoucher
												? strings.VOUCHER.CLAIM_TICKETS
												: `${
														strings.VOUCHER
															.DOWNLOAD_TICKETS
												  } ${
														ticket.name
															? ticket.name
															: ''
												  } ${
														pdf?.length > 1
															? idx + 1
															: ''
												  }`}
										</button>
									</a>
								</div>
							</div>
						))}
					</div>
				</Conditional>

				<Conditional
					if={
						multipleTickets &&
						(isQRSectionVisible || isBarcodeSectionVisible)
					}
				>
					<div>
						<LineDivider />
						<LP className='ticket-subheading'>
							{strings.VOUCHER.SCAN_CODES}
						</LP>
					</div>
				</Conditional>
			</div>

			<Conditional if={isQRSectionVisible}>
				<div
					className={classNames({
						'grid-container': true,
						qrcode: true,
						'dummy-blur': isDummy,
						'disney-qr-grid-container':
							isDisneyVoucher || qr?.[0]?.ticket?.id?.length > 20,
					})}
				>
					{qr.map((ticket: any, idx: any) => (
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
							</div>

							<Conditional if={ticket?.name}>
								<div
									className={`ticket-name qr text-center ${
										isDisneyVoucher
											? 'disney-font-size'
											: ''
									}`}
								>
									{ticket?.name}
								</div>
							</Conditional>
						</div>
					))}
				</div>
			</Conditional>

			<Conditional if={isBarcodeSectionVisible}>
				<div
					className={classNames({
						'grid-container': true,
						barcode: true,
						'multi-ticket-margin':
							multipleTickets || qr?.length >= 1,
						'dummy-blur': isDummy,
					})}
				>
					{barcode.map((ticket: any, idx: any) => (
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
					{text.map((ticket: any, idx: any) => (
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
