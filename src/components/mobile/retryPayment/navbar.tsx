// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

import BookingFlowHeader, { HeaderTitle } from '../bookingFlowHeader';
import CustomHeader from '../customHeader';

const Wrapper = styled.div`
	${HeaderTitle} {
		${getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE_LARGE)}
	}
`;

export const Navbar = ({
	bookingId,
	cancelBooking,
}: {
	bookingId: string;
	cancelBooking: () => void;
}) => {
	const { booking, product } = useBookingState();

	return (
		<CustomHeader isCheckoutPageExperiment onSVGClick={cancelBooking}>
			<Wrapper>
				<BookingFlowHeader
					title={strings.formatString(
						strings.RETRY_PAYMENT.HEADER_TITLE,
						bookingId,
					)}
					booking={booking}
					product={product}
					useCustomTitle
				/>
			</Wrapper>
		</CustomHeader>
	);
};
