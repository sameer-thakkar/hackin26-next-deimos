/* eslint-disable no-control-regex */
import { duration, utc } from 'moment';

export enum BOOKING_STATUS {
	PENDING = 'PENDING',
	COMPLETED = 'COMPLETED',
	CANCELLED = 'CANCELLED',
	REFUNDED = 'REFUNDED',
	UNCAPTURED = 'UNCAPTURED',
}

export enum InventoryType {
	FIXED_START_FIXED_DURATION = 'FIXED_START_FIXED_DURATION',
	FIXED_START_FLEXIBLE_DURATION = 'FIXED_START_FLEXIBLE_DURATION',
	FLEXIBLE_START_FIXED_DURATION = 'FLEXIBLE_START_FIXED_DURATION',
	FLEXIBLE_START_FLEXIBLE_DURATION = 'FLEXIBLE_START_FLEXIBLE_DURATION',
}

export enum COUNTRY_CODES {
	USA = 'US',
	AUS = 'AU',
	UAE = 'AE',
	FRANCE = 'FR',
	UK = 'GB',
	SPAIN = 'ES',
}

export enum TicketUIType {
	IMAGE = 'IMAGE',
	TICKET_NUMBER = 'TICKET_NUMBER',
	PDF = 'PDF',
	NONE = 'NONE',
}

export enum TicketType {
	QRCODE = 'QRCODE',
	BARCODE = 'BARCODE',
	TEXT = 'TEXT',
	PDF = 'PDF_URL',
	HTML = 'HTML_URL',
}

export enum TicketRedemptionMethods {
	DIRECT_ENTRY = 'DIRECT_ENTRY',
	ESCORTED_ENTRY = 'ESCORTED_ENTRY',
	EXCHANGE_FOR_TICKET = 'EXCHANGE_FOR_TICKET',
}

export enum TicketVisibilityOverride {
	HIDE = 'HIDE',
	SHOW_DEFAULT = 'SHOW_DEFAULT',
}

export module MVoucher {
	export interface IPaxDetail {
		guestType: string;
		displayName: string;
		pluralDisplayName: string;
		paxCount: number;
	}

	export interface ITour {
		parentTourGroupName: string;
		tourName: string;
		variantName: string;
		tourGroupName: string;
		tourGroupId: string;
		meetingPointAddress?: any;
		tourAddress: string;
		meetingPointLatitude?: any;
		meetingPointLongitude?: any;
	}

	export interface IVendor {
		name: string;
		imageUrl: string;
		vendorContactInfo: string;
	}

	export interface ISeatDetails {
		section: string;
		row: string;
		seatNumber: string;
		seatCode: string;
	}

	export interface ISeatmapDetails {
		sectionName: string;
		seatDetails: ISeatDetails[];
	}

	export interface ITicket {
		url?: string;
		id?: string;
		ticketUIType: TicketUIType;
		ticketType: TicketType;
		ticketLocalCacheURL?: string;
		expiryDate?: string;
		name?: string;
	}
}

const getGrammarCorrectedPaxString = (paxDetail: MVoucher.IPaxDetail) => {
	if (paxDetail.paxCount > 1) {
		return `${paxDetail.paxCount} ${paxDetail.pluralDisplayName}`;
	}

	return `${paxDetail.paxCount} ${paxDetail.displayName}`;
};

export const getPaxDetailString = (paxDetails: Array<MVoucher.IPaxDetail>) => {
	let paxDetailString = '';

	paxDetails.forEach((item, index) => {
		if (index === 0) {
			paxDetailString = `${getGrammarCorrectedPaxString(item)}`;
		} else
			paxDetailString = `${paxDetailString}, ${getGrammarCorrectedPaxString(
				item,
			)}`;
	});

	return paxDetailString;
};

export const getSeatmapDetailString = (
	seatmapDetails: Array<MVoucher.ISeatmapDetails>,
) => {
	if (!seatmapDetails) return null;

	let seatmapDetailString = '';

	seatmapDetails.forEach(seat => {
		if (seatmapDetailString.length === 0) {
			seatmapDetailString = `${seat.sectionName} - `;
		} else {
			seatmapDetailString = `${seatmapDetailString}\n${seat.sectionName} - `;
		}
		let seatDetailString = '';
		seat.seatDetails.forEach(seatDetail => {
			if (seatDetailString.length === 0)
				seatDetailString = `${seatDetail.row}${seatDetail.seatNumber}`;
			else
				seatDetailString += `, ${seatDetail.row}${seatDetail.seatNumber}`;
		});
		seatmapDetailString = `${seatmapDetailString}${seatDetailString}`;
	});

	return seatmapDetailString;
};

export const timeConversion = (milliseconds: number) => {
	const hours = Math.floor(duration(milliseconds).asHours());
	const min = parseInt(utc(milliseconds).format('mm'));
	return `${hours ? `${hours} ${hours === 1 ? 'hour' : 'hours'}` : ''} ${
		min ? `${min} min` : ''
	}`;
};

export const getTicket = tickets => {
	const hasPdf = tickets?.find(
		ticket =>
			ticket.ticketType === TicketType.PDF ||
			ticket.ticketType === TicketType.HTML,
	);

	const isMultiTicketType = (tickets: Array<MVoucher.ITicket>): boolean => {
		let hasOther = tickets?.find(
			ticket => ticket.ticketType !== TicketType.PDF,
		);
		return hasPdf && hasOther ? true : false;
	};

	const multipleTickets =
		tickets && tickets?.length > 1 && isMultiTicketType(tickets);

	const ticketType = {
		qr: tickets?.filter(ticket => ticket.ticketType === TicketType.QRCODE),
		barcode: tickets?.filter(
			ticket => ticket.ticketType === TicketType.BARCODE,
		),
		text: tickets?.filter(ticket => ticket.ticketType === TicketType.TEXT),
		pdf: tickets?.filter(
			ticket =>
				ticket.ticketType === TicketType.PDF ||
				ticket.ticketType === TicketType.HTML,
		),
	};
	return { ticketType, multipleTickets };
};

export const getQueryString = (query): string => {
	const {
		ticketType,
		count,
		lang,
		date,
		time,
		spRef,
		seats,
		duration,
		expiry,
	} = query;

	let searchObject = new URLSearchParams();
	if (ticketType) searchObject.set('ticketType', ticketType);
	if (count) searchObject.set('count', count);
	if (lang) searchObject.set('lang', lang.toUpperCase());
	if (date) searchObject.set('date', date);
	if (time) searchObject.set('time', time);
	if (spRef) searchObject.set('spRef', spRef);
	if (seats) searchObject.set('seats', seats);
	if (duration) searchObject.set('duration', duration);
	if (expiry) searchObject.set('expiry', expiry);
	return searchObject.toString();
};

export const getVoucherBookingList = bookingDetails => {
	const { tickets } = bookingDetails;
	const bookingDetailsList = tickets?.map(ticket => {
		let bookingData = { ...bookingDetails };
		bookingData.tickets = [ticket];
		return bookingData;
	});
	return bookingDetailsList;
};

export const getParsedHtml = (html: string): string => {
	const redemptionNewFormatFlag = html.includes('contentV2');

	if (redemptionNewFormatFlag) return html;

	const newLineRegex = new RegExp('\n*', 'g');
	const newLineHTML = html.replaceAll(newLineRegex, '');
	const brRegex = new RegExp('([\t ]*<br>[\t ]*)+', 'g');
	const brFixedHTML = newLineHTML.replaceAll(brRegex, '<br>');
	const pbrRegex = new RegExp('</p>[\t ]*<br>', 'g');
	const pbrFixedHTML = brFixedHTML.replaceAll(pbrRegex, '</p>');

	const hyphenRegex = new RegExp('-[\t ]+(.+?)<br>', 'g');
	const bulletFixedHTML = pbrFixedHTML.replaceAll(
		hyphenRegex,
		'<ul><li>$1</li></ul>',
	);

	const pbrStrongRegex = new RegExp('<p>[\t ]*<br>[\t ]*<strong>', 'g');
	const headingFixedHTML = bulletFixedHTML.replaceAll(
		pbrStrongRegex,
		'<p><strong>',
	);
	return headingFixedHTML;
};

export const getIsDurationFixed = (tourInventoryType: string) => {
	return (
		tourInventoryType === InventoryType.FIXED_START_FIXED_DURATION ||
		tourInventoryType === InventoryType.FLEXIBLE_START_FIXED_DURATION
	);
};
