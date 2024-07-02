import { useRouter } from 'next/router';

import { useBookingContext } from 'Components/desktop/bookingItineraryCard/hooks/BookingStateContext';
import BookingFlowHeader from 'Components/mobile/bookingFlowHeader';
import CustomHeader from 'Components/mobile/customHeader';

import { getCurrentBookingStage } from 'Utils/bookingFlowUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { strings } from 'Constants/strings';

export const Navbar = ({
	isTransparent,
	title,
}: {
	isTransparent: boolean;
	title?: string;
}) => {
	const { back, query, pathname, asPath } = useRouter();
	const { booking, host, product } = useBookingContext();
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const stage = getCurrentBookingStage(location);

	return (
		<CustomHeader
			onSVGClick={back}
			isTransparent={isTransparent}
			isCheckoutPageExperiment={!!title}
		>
			<BookingFlowHeader
				title={title || strings.CPCB_CONFIRM_N_PAY}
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
