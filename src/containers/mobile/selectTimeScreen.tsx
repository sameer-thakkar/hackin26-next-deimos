import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { checkIsMicroband, trackMwebDrawer } from 'Utils/analytics';
import {
	bookingFlowReplace,
	getAnalyticsFlowType,
	hasSingleTimeSlot,
} from 'Utils/bookingFlowUtils';
import {
	getBooking,
	getDomainConfig,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	MWEB_DRAWER_TYPES,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import TimeList from './timeList';

type SelectTimeScreenProps = {
	id?: string;
	params?: any;
	location?: any;
	product?: any;
	pricing?: any;
	booking?: any;
	selectedDate?: string;
	selectedTourId?: number;
	selectedVariantId?: number;
	selectedTime?: string;
};

class SelectTimeScreen extends React.PureComponent<SelectTimeScreenProps> {
	componentDidMount() {
		const {
			id,
			booking: { selectedDate, selectedTourId },
			params: { lang },
			product,
		} = this.props;

		trackMwebDrawer({
			isOpen: true,
			type: MWEB_DRAWER_TYPES.TIME_DRAWER,
			flowType: getAnalyticsFlowType(product),
			tgid: id,
		});
		if (!selectedDate || !selectedTourId) {
			const stage = BOOKING_FLOW_STAGE.SELECT;
			bookingFlowReplace({
				id,
				lang,
				stage,
			});
		}
	}

	onTimeListClose = () => {
		const {
			id,
			params: { lang, couponCode },
			selectedDate,
			product,
			// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
			mbName,
		} = this.props;
		trackMwebDrawer({
			isOpen: false,
			flowType: getAnalyticsFlowType(product),
			tgid: Number(id),
			type: MWEB_DRAWER_TYPES.PAX_DRAWER,
			[ANALYTICS_PROPERTIES.MB_NAME]: checkIsMicroband(mbName),
		});

		const stage = BOOKING_FLOW_STAGE.SELECT;
		bookingFlowReplace({
			id,
			lang,
			stage,
			date: selectedDate,
			couponCode,
		});
	};

	render() {
		const {
			id,
			selectedTourId,
			// @ts-expect-error TS(2339): Property 'timeSlots' does not exist on type 'Reado... Remove this comment to see the full error message
			timeSlots,
			product,
			pricing,
			selectedDate,
		} = this.props;

		const showCustomHeightForSharedTransferFlow =
			product?.flowType === BOOKING_FLOW_TYPE.SHARED_AIRPORT_TRANSFER &&
			hasSingleTimeSlot(
				pricing?.inventoryMap,
				selectedDate,
				selectedTourId,
			);

		return (
			<div className='p-lr-20 p-b-20'>
				<SlideUpPopup
					popupHeight={
						showCustomHeightForSharedTransferFlow
							? '40dvh'
							: undefined
					}
					visible={selectedTourId !== null}
					heading={
						timeSlots?.length > 1
							? strings.SELECT_TIME
							: strings.SINGLE_TIME
					}
					onClose={this.onTimeListClose}
				>
					<TimeList id={id} tourId={selectedTourId} />
				</SlideUpPopup>
			</div>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { query, pathname, asPath } = ownProps.router;
	const { id } = query;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const { selectedDate, selectedTime, selectedTourId, selectedVariantId } =
		booking;

	const timeSlots =
		pricing?.inventoryMap?.[selectedDate]?.[String(selectedTourId)];
	const { name } = getDomainConfig(state) ?? {};
	return {
		id,
		params: query,
		location,
		product,
		pricing,
		booking,
		selectedDate,
		selectedTourId,
		selectedVariantId,
		selectedTime,
		timeSlots,
		mbName: name,
	};
};

const SelectTimePage = withRouter(
	connect(mapStateToProps, null)(SelectTimeScreen),
);

export default SelectTimePage;
