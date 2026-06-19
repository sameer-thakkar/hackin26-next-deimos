import { useState } from 'react';
import dayjs from 'dayjs';

import { css } from '@headout/pixie/css';
import { Text } from '@headout/eevee';

import { DayOfSellBackBanner } from './DayOfSellBackBanner';

type UserBooking = {
	id: number;
	experienceName: string;
	startDatetime: string;
	isSeatmap: boolean;
	seat: { section: string; row: string; number: string };
	faceValueCents: number;
	walletCreditCents: number;
	status: string;
};

type MyBookingsPageProps = {
	bookings: UserBooking[];
	onSellBack: (bookingId: number) => void;
	currencySymbol?: string;
};

const pageWrapper = css({
	maxWidth: '56rem',
	margin: '0 auto',
	padding: 'space.32 space.24',
});

const pageTitleStyle = css({
	fontSize: 'font.size.28',
	fontWeight: 'font.weight.700',
	lineHeight: 'lh.36',
	color: 'semantic.text.grey.1',
	marginBottom: 'space.24',
});

const bookingCard = css({
	background: '#ffffff',
	border: '1px solid #e5e7eb',
	borderRadius: 'radius.12',
	padding: 'space.20',
	marginBottom: 'space.16',
});

const bookingHeader = css({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'flex-start',
	marginBottom: 'space.12',
});

const bookingTitleStyle = css({
	fontSize: 'font.size.18',
	fontWeight: 'font.weight.600',
	lineHeight: 'lh.24',
	color: 'semantic.text.grey.1',
});

const bookingMetaStyle = css({
	fontSize: 'font.size.14',
	fontWeight: 'font.weight.400',
	lineHeight: 'lh.20',
	color: 'semantic.text.grey.3',
	marginTop: 'space.4',
});

const statusBadge = css({
	display: 'inline-block',
	padding: 'space.4 space.10',
	borderRadius: 'radius.20',
	fontSize: 'font.size.12',
	fontWeight: 'font.weight.600',
	background: '#dcfce7',
	color: '#166534',
});

const emptyState = css({
	textAlign: 'center',
	padding: 'space.48',
	color: 'semantic.text.grey.3',
	fontSize: 'font.size.16',
});

const formatCents = (cents: number, symbol: string) =>
	`${symbol}${(cents / 100).toFixed(0)}`;

export const MyBookingsPage = ({
	bookings,
	onSellBack,
	currencySymbol = '£',
}: MyBookingsPageProps) => {
	return (
		<div className={pageWrapper}>
			<Text className={pageTitleStyle}>My Bookings</Text>

			{bookings.length === 0 ? (
				<div className={emptyState}>No upcoming bookings found.</div>
			) : (
				bookings.map(booking => {
					const isToday = dayjs().isSame(
						dayjs(booking.startDatetime),
						'day',
					);
					const isSellBackEligible = isToday && booking.isSeatmap;
					const walletCreditAmount = formatCents(
						booking.walletCreditCents,
						currencySymbol,
					);

					return (
						<div key={booking.id} className={bookingCard}>
							{isSellBackEligible && (
								<DayOfSellBackBanner
									show={booking.experienceName}
									walletCreditAmount={walletCreditAmount}
									onSellBack={() => onSellBack(booking.id)}
								/>
							)}

							<div className={bookingHeader}>
								<div>
									<Text className={bookingTitleStyle}>
										{booking.experienceName}
									</Text>
									<Text className={bookingMetaStyle}>
										{booking.seat.section} {booking.seat.row}
										{booking.seat.number} ·{' '}
										{dayjs(booking.startDatetime).format(
											'ddd, D MMM · h:mm A',
										)}
									</Text>
									<Text className={bookingMetaStyle}>
										{formatCents(
											booking.faceValueCents,
											currencySymbol,
										)}{' '}
										face value
									</Text>
								</div>
								<span className={statusBadge}>
									{booking.status}
								</span>
							</div>
						</div>
					);
				})
			)}
		</div>
	);
};
