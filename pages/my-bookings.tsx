import type { GetServerSideProps } from 'next';

import { MyBookingsPage } from 'Components/desktop/sellBack/MyBookingsPage';

import { loadCommonMessages } from 'I18n/loadMessages';

// Seeded demo booking matching the sell-back-service seed data
const DEMO_BOOKINGS = [
	{
		id: 1001,
		experienceName: 'Hamilton',
		startDatetime: new Date().toISOString(),
		isSeatmap: true,
		seat: { section: 'Stalls', row: 'D', number: '14' },
		faceValueCents: 10000,
		walletCreditCents: 6400,
		status: 'Confirmed',
	},
];

type MyBookingsProps = {
	bookings: typeof DEMO_BOOKINGS;
};

const handleSellBack = (bookingId: number) => {
	if (typeof window !== 'undefined') {
		window.location.href = `/alts-cancel/${bookingId}`;
	}
};

export default function MyBookings({ bookings }: MyBookingsProps) {
	return (
		<MyBookingsPage
			bookings={bookings}
			onSellBack={handleSellBack}
			currencySymbol='£'
		/>
	);
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => {
	const lang = locale || 'en';
	const messages = await loadCommonMessages({ lang });

	return {
		props: {
			lang,
			messages,
			bookings: DEMO_BOOKINGS,
		},
	};
};
