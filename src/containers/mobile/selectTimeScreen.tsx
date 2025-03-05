import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import cookie from 'nookies';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';
import { SwipesheetLevelBooster } from 'Components/common/scarcityBoosters/SwipesheetLevelBooster';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import {
	doesCurrentTimeslotHaveTicketsRemainingBooster,
	returnScarcityBoostersConfig,
	shouldTriggerScarcityBoosterExperiment,
} from 'Hooks/useScarcityBoosters';
import { checkIsMicroband, trackMwebDrawer } from 'Utils/analytics';
import {
	bookingFlowReplace,
	getAnalyticsFlowType,
	hasSingleTimeSlot,
} from 'Utils/bookingFlowUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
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
	COOKIE,
	MWEB_DRAWER_TYPES,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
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
			pricing,
		} = this.props;

		const {
			showDateLevelLikelyToSellOutBooster,
			toursWithTopLevelLikelyToSellOut,
		} = returnScarcityBoostersConfig({ pricing, selectedDate });

		let scarcityBoostersProperties: Record<string, string> = {};

		if (
			showDateLevelLikelyToSellOutBooster ||
			toursWithTopLevelLikelyToSellOut.length > 0
		) {
			scarcityBoostersProperties = {
				[ANALYTICS_PROPERTIES.SCARCITY_BOOSTER_TYPE]:
					showDateLevelLikelyToSellOutBooster
						? 'Global Booster'
						: 'Time Booster',
			};
		}

		trackMwebDrawer({
			isOpen: true,
			type: MWEB_DRAWER_TYPES.TIME_DRAWER,
			flowType: getAnalyticsFlowType(product),
			tgid: id,
			...scarcityBoostersProperties,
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
			booking,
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
			shallow: booking?.isSelectPageExperimentalFlow,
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
			selectedTime,
		} = this.props;

		const isSingleTimeSlot = hasSingleTimeSlot(
			pricing?.inventoryMap,
			selectedDate,
			selectedTourId,
		);
		const showCustomHeightForSharedTransferFlow =
			product?.flowType === BOOKING_FLOW_TYPE.SHARED_AIRPORT_TRANSFER &&
			isSingleTimeSlot;

		const cookies = cookie.get();
		const hsid = cookies[COOKIE.SANDBOX_ID];

		const usingScarcityBoosters =
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SCARCITY_BOOSTERS,
				hsid,
				true,
			) === VARIANTS.SHOW_SCARCITY_BOOSTERS &&
			shouldTriggerScarcityBoosterExperiment({ pricing, selectedDate });

		const {
			toursWithTopLevelLikelyToSellOut,
			showDateLevelLikelyToSellOutBooster,
		} = returnScarcityBoostersConfig({ pricing, selectedDate });

		const { shouldShowTicketsRemainingBooster, remaining } =
			doesCurrentTimeslotHaveTicketsRemainingBooster({
				pricing,
				selectedDate,
				selectedTourId: selectedTourId?.toString() ?? '',
				selectedTime,
			});

		const showTimeSwipesheetLevelBooster =
			toursWithTopLevelLikelyToSellOut.includes(
				selectedTourId?.toString?.() ?? '',
			) ||
			showDateLevelLikelyToSellOutBooster ||
			(shouldShowTicketsRemainingBooster &&
				isSingleTimeSlot &&
				usingScarcityBoosters);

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
					headerStyles={
						showTimeSwipesheetLevelBooster && usingScarcityBoosters
							? { marginBottom: 0 }
							: { paddingTop: '1.5rem' }
					}
				>
					<Conditional if={usingScarcityBoosters}>
						<RenderOneOf
							positionalConditions={[
								shouldShowTicketsRemainingBooster &&
									isSingleTimeSlot,
								toursWithTopLevelLikelyToSellOut.includes(
									selectedTourId?.toString?.() ?? '',
								) || showDateLevelLikelyToSellOutBooster,
							]}
							noDefault
						>
							<SwipesheetLevelBooster
								boosterType='xTicketsLeft'
								ticketCount={remaining}
							/>
							<SwipesheetLevelBooster
								boosterType='likelyToSellOut'
								ticketCount={undefined}
							/>
						</RenderOneOf>
					</Conditional>

					<TimeList
						id={id}
						tourId={selectedTourId}
						showTimeSwipesheetLevelBooster={
							showTimeSwipesheetLevelBooster &&
							usingScarcityBoosters
						}
					/>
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
