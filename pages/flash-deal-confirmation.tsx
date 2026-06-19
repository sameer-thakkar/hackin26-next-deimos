import type { GetServerSideProps } from 'next';

import { BuyerConfirmationScreen } from 'Components/desktop/sellBack/BuyerConfirmationScreen';

import { loadCommonMessages } from 'I18n/loadMessages';

// Demo purchase — in production these come from the purchase API response
const DEMO_PURCHASE = {
	bookingRef: 'FD-20260619-H14',
	experienceName: 'Hamilton',
	seatLabel: 'Stalls D14',
	showtime: 'Tonight · 7:30 PM',
	venueName: 'Victoria Palace Theatre',
	pricePaid: '£80',
};

export default function FlashDealConfirmation() {
	return <BuyerConfirmationScreen {...DEMO_PURCHASE} />;
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => {
	const lang = locale || 'en';
	const messages = await loadCommonMessages({ lang });

	return {
		props: { lang, messages },
	};
};
