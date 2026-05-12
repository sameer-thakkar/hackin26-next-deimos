import { useRouter } from 'next/router';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import BookingFlowHeader from 'Components/mobile/bookingFlowHeader';
import CustomHeader from 'Components/mobile/customHeader';

import { getCurrentBookingStage } from 'Utils/bookingFlowUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

export const Navbar = ({
	isTransparent,
	title,
	id,
}: {
	isTransparent: boolean;
	title?: string;
	id: string;
}) => {
	const intl = useIntlAdapter();
	const { back, query, pathname, asPath } = useRouter();
	const { booking, host, product } = useBookingState({ id });
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const stage = getCurrentBookingStage(location);

	return (
		<CustomHeader
			onSVGClick={back}
			isTransparent={isTransparent}
			isCheckoutPageExperiment={!!title}
		>
			<BookingFlowHeader
				title={title || intl.t('CPCB_CONFIRM_N_PAY')}
				stage={stage}
				booking={booking}
				host={host}
				product={product}
				isExperimentalSelectPage={true}
				isTransparent={isTransparent}
				useCustomTitle
			/>
		</CustomHeader>
	);
};
