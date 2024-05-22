import React from 'react';
import { useSelector } from 'react-redux';

import { getBreakupObject } from 'Utils/breakupUtils';
import { getModifiedTourIdOrder } from 'Utils/comboUpsell';
import { getHost } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import BookingPriceBreakup from '../priceSummary/bookingPriceBreakup';
import SlideUpPopup from '../slideUpPopup';

import BreakupDrawerWrapper from './breakupDrawerWrapper';
import { BookingPriceBreakupWrapper } from './styles';

interface IBreakupDrawer {
	pricing: any;
	booking: any;
	product: any;
	comboTourGroupId: number;
	upsellProductTourId: number;
	onBreakupDrawerClose: () => void;
}

const BreakupDrawer = ({
	pricing = null,
	booking = null,
	product,
	upsellProductTourId,
	onBreakupDrawerClose,
}: IBreakupDrawer) => {
	const { host } = useSelector(state => ({
		host: getHost(state),
	}));

	if (!pricing || !booking || !product) {
		return null;
	}

	const { tourIds = [] } = pricing;

	/**
	 * If the combo is made up of TID X + Y, and user has started with TID Y, show breakup in the Y + X format
	 */
	const modifiedTourIdOrder = getModifiedTourIdOrder(
		tourIds,
		upsellProductTourId,
	);
	const { currency } = product;
	const breakup = getBreakupObject(booking);

	return (
		<SlideUpPopup
			visible={true}
			heading={strings.COMBO_UPSELL.PRICE_BREAKUP}
			onClose={onBreakupDrawerClose}
			isFullWidthSlider
			popupHeight='auto'
			backgroundZIndex={1001}
			minRemGapFromTop={1.5}
		>
			{modifiedTourIdOrder?.map((tourId: number, index: number) => (
				<BreakupDrawerWrapper
					key={tourId}
					index={index}
					pricing={pricing}
					booking={booking}
					breakup={breakup}
					tourId={tourId}
					currency={currency}
					isLastProduct={index + 1 === modifiedTourIdOrder?.length}
				/>
			))}
			<BookingPriceBreakupWrapper>
				<BookingPriceBreakup
					breakup={breakup}
					pricing={pricing}
					isStickyVariant={false}
					host={host}
					isCombo={true}
					booking={booking}
				/>
			</BookingPriceBreakupWrapper>
		</SlideUpPopup>
	);
};

export default BreakupDrawer;
