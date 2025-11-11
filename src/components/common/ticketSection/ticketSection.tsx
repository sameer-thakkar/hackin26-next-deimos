/* eslint-disable @next/next/no-img-element */
import classNames from 'classnames';

import { Text } from '@headout/eevee';
import { css, cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { LineDivider } from 'Components/common/vouchers/commonStyles';

import { strings } from 'Constants/strings';

import Image from '../image';
import { ETourType } from '../vouchers/voucher/interface';

import { protectedTicketTextOverlayStyle, TicketContainer } from './style';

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
	hideProtectedTicket?: boolean;
	hideUntilProtectedTicket?: string;
	doesTicketRequireUnlocking: boolean;
	isEligibleForPayNow?: boolean;
}

export default function TicketSection({
	ticketType,
	multipleTickets,
	isDummy,
	isDisneyVoucher,
	tourType,
	isChristmasRockettesVoucher,
	hideProtectedTicket,
	hideUntilProtectedTicket,
	doesTicketRequireUnlocking,
	isEligibleForPayNow,
}: ITicketSection) {
	const { pdf, qr, barcode, text } = ticketType;
	const isQRSectionVisible = qr?.length >= 1;
	const isBarcodeSectionVisible = barcode?.length >= 1;

	if (hideProtectedTicket) {
		return (
			<TicketContainer>
				<div
					className={cx(
						css({
							'& .grid-element': {
								position: 'relative',
							},
						}),
					)}
				>
					<Text
						className={css({
							textStyle: 'para.regular',
							marginBottom: 'space.16',

							'@media (min-width: 768px)': {
								marginBottom: 'space.24',
							},
						})}
					>
						{isEligibleForPayNow
							? strings.FLEXIBLE_CANCELLATION
									.TICKETS_CONFIRMED_WITH_BNPL
							: strings.FLEXIBLE_CANCELLATION.TICKETS_CONFIRMED}
					</Text>

					<div className='grid-element' key={`qr`}>
						<div className={protectedTicketTextOverlayStyle}>
							{strings.formatString(
								strings.FLEXIBLE_CANCELLATION.PROTECTED_UNTIL,
								// @ts-ignore-next-line to be fixed by code owners
								hideUntilProtectedTicket,
							)}
						</div>
						<div
							className={cx(
								'qr-container',
								css({
									'& img': {
										width: '8rem!',
										height: '8rem',
									},
								}),
							)}
						>
							<Image
								width={128}
								height={128}
								src={
									'https://cdn-imgix.headout.com/assets/images/qr-codes/blurred-qr.png'
								}
								alt='qrCode'
							/>
						</div>
					</div>
				</div>
			</TicketContainer>
		);
	}

	const pdfCTAText = (ticket: any, idx: number) =>
		tourType === ETourType.AIRPORT_TRANSFER
			? strings.VOUCHER.ACCESS_TRACKING_LINK
			: isChristmasRockettesVoucher
			? strings.VOUCHER.CLAIM_TICKETS
			: doesTicketRequireUnlocking
			? strings.VOUCHER.UNLOCK_CODES_CTA
			: `${strings.VOUCHER.DOWNLOAD_TICKETS} ${
					ticket.name ? ticket.name : ''
			  } ${pdf?.length > 1 ? idx + 1 : ''}`;

	return (
		<TicketContainer>
			<div>
				<Conditional if={pdf?.length >= 1}>
					<div
						className={classNames({
							'pdf-container': true,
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
											{pdfCTAText(ticket, idx)}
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
