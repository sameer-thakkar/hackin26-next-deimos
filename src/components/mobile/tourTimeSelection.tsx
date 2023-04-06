import React from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import withCookies from 'HOC/withCookies';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import TourTimeSelectionBase from 'Components/common/tourTimeSelection';
import SeatingChart from 'Components/mobile/seatingChart';
import TourSlotsList from 'Components/mobile/tourSlotsList';

import { CalendarIcon } from 'Assets/svg/bookingPage';

import { trackEvent } from 'Utils/analytics';
import {
	bookingFlowReplace,
	checkIfArabianGrandPrixProduct,
	getBookingFlowUrl,
	isSingleTimeProduct,
} from 'Utils/bookingFlowUtils';
import {
	getConstructedDateTimeData,
	getScheduleInfoList,
} from 'Utils/bookingUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { BOOKING_FLOW_STAGE, BOOKING_FLOW_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SelectionSummary = styled.div<{ $isArabianGrandPrixProduct?: boolean }>`
	display: ${({ $isArabianGrandPrixProduct }) =>
		$isArabianGrandPrixProduct ? 'none' : 'grid'};
	grid-template-columns: 1fr auto;
	justify-content: space-between;
	padding: 1.6rem 2.4rem;
	border-bottom: 0.01rem solid ${colors.GREY_DS.G6};
`;

const IconTextWrapper = styled.div<{ $threeColumn?: boolean }>`
	display: grid;
	grid-template-columns: auto auto ${({ $threeColumn }) =>
			$threeColumn && '1fr'};
	justify-content: left;
	column-gap: 0.8rem;
	align-items: center;

	span {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}

	svg {
		height: 2rem;
		width: 2rem;
	}
`;

const EditLink = styled.a`
	align-self: start;
	text-align: right;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
	line-height: 2rem; // overriden to center the element with IconTextWrapper's first line.

	&& {
		color: ${colors.BEACH};
	}
`;

class TourTimeSelection extends TourTimeSelectionBase {
	static propTypes = {
		id: PropTypes.string,
		seatSVG: PropTypes.string,
		pricing: PropTypes.object,
		date: PropTypes.string,
		filteredTime: PropTypes.string,
		onTimeChange: PropTypes.func,
		onSlotChange: PropTypes.func,
		onStageChange: PropTypes.func,
		availableSeatsMap: PropTypes.object,
	};

	componentDidMount() {
		// @ts-expect-error TS(2339): Property 'id' does not exist on type 'Readonly<Pro... Remove this comment to see the full error message
		const { booking, id, pricing } = this.props;
		const { selectedTime, language: lang, selectedDate } = booking;
		const { inventoryStructure, inventoryMapByDateTime } = pricing;
		const isSingleTime = isSingleTimeProduct(inventoryStructure);

		if (isSingleTime) {
			const [firstAvailableTime] =
				Object.keys(inventoryMapByDateTime?.[selectedDate]) ?? [];
			this.onTimeSlotChange({
				defaultSelection: true,
				time: firstAvailableTime,
			});
		}

		if (!selectedTime && !isSingleTime) {
			bookingFlowReplace({
				id,
				lang,
				stage: BOOKING_FLOW_STAGE.SVG_SELECT,
				...(selectedDate && { date: selectedDate }),
			});
			return;
		}

		this.sendAnalyticsEvent();
	}

	onTourHover = (tourId: any, time: any) => {
		if (this.state.highlightedTourId !== Number(tourId)) {
			this.setState({
				highlightedTourId: Number(tourId),
				seatmapData: this.getCorrespondingSeatMapData(tourId, time),
			});
		}
	};

	onTimeSlotChange = ({ time, defaultSelection }: any) => {
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		this.props.onTimeChange(time, defaultSelection);
	};

	sendAnalyticsEvent = () => {
		// @ts-expect-error TS(2339): Property 'id' does not exist on type 'Readonly<Pro... Remove this comment to see the full error message
		const { id, booking, pricing } = this.props;
		const { selectedDate, selectedTourId } = booking;
		const { inventoryMapByDateTime } = pricing;
		if (selectedDate) {
			const allTimeSlots = Object.keys(
				inventoryMapByDateTime?.[selectedDate],
			);
			// Analytics Mobile Events # TimeSlots Viewed : SVG Flow
			trackEvent({
				eventName: 'TimeSlots Viewed',
				'Tour Group ID': id,
				date: selectedDate,
				tourID: selectedTourId,
				timeSlots: allTimeSlots,
				'Flow Type': BOOKING_FLOW_TYPE.SVG,
			});
		}
	};

	render() {
		const {
			// @ts-expect-error TS(2339): Property 'id' does not exist on type 'Readonly<Pro... Remove this comment to see the full error message
			id,
			pricing,
			date,
			seatSVG,
			onSlotChange,
			// @ts-expect-error TS(2339): Property 'onStageChange' does not exist on type 'R... Remove this comment to see the full error message
			onStageChange,
			filteredTime,
			booking,
			// @ts-expect-error TS(2339): Property 'onDateChange' does not exist on type 'Re... Remove this comment to see the full error message
			onDateChange,
		} = this.props;
		const { language: lang } = booking;
		const { highlightedTourId, clickedTourId, seatmapData } = this.state;
		const dateEditURL = getBookingFlowUrl({
			id,
			lang,
			stage: BOOKING_FLOW_STAGE.SVG_SELECT,
		});
		const { tours } = pricing;
		const scheduleInfoList = getScheduleInfoList(pricing, date);
		const uniqueScheduleInfos = scheduleInfoList.reduce(
			(list: any, cur: any) => {
				if (list.indexOf(cur) === -1) {
					list.push(cur);
				}
				return list;
			},
			[],
		);
		const showScheduleInfo = uniqueScheduleInfos.length === 1;
		const isArabianGrandPrixProduct = checkIfArabianGrandPrixProduct(id);

		const tourSlotsListProps = {
			pricing,
			date,
			highlightedTourId,
			clickedTourId,
			onSlotChange,
			filteredTime,
			showScheduleInfo: !showScheduleInfo,
			onTourHover: this.onTourHover,
			seatSelection: !!seatSVG,
		};

		const tourIds = tours.map((tour: any) => tour?.id);

		const getSelectedDateTime = () => {
			const constructedDateTimeData = getConstructedDateTimeData(
				booking,
				pricing,
			);

			return constructedDateTimeData.timeWithoutSeconds
				? `${constructedDateTimeData.timeWithoutSeconds}, ${constructedDateTimeData.expandedDate}`
				: `${constructedDateTimeData.expandedDate}`;
		};

		const trackEditButtonClick = (type: any) => {
			trackEvent({
				eventName: 'SVG Summary Edit Button Clicked',
				[ANALYTICS_PROPERTIES.TGID]: Number(id),
				[ANALYTICS_PROPERTIES.TYPE]: type,
			});
		};

		return (
			<div
				className={`tour-time-selection-wrapper  time-list${
					seatSVG ? ' seat-list' : ''
				}`}
			>
				<div className='seat-time-selector-wrapper'>
					<SelectionSummary
						$isArabianGrandPrixProduct={isArabianGrandPrixProduct}
					>
						<IconTextWrapper $threeColumn>
							<CalendarIcon />
							<LSpan>{getSelectedDateTime()}</LSpan>
							<Link href={dateEditURL} passHref>
								<EditLink
									onClick={() => {
										onDateChange(null);
										trackEditButtonClick('Datetime');
									}}
									className='block'
								>
									{strings.CMN_EDIT}
								</EditLink>
							</Link>
						</IconTextWrapper>
					</SelectionSummary>
					{seatSVG ? (
						// @ts-expect-error TS(2769): No overload matches this call.
						<SeatingChart
							svg={seatSVG}
							className='seat-svg'
							tourIds={tourIds}
							selectedTourId={highlightedTourId}
							seatmapData={seatmapData}
							onSvgClick={this.onSvgClick}
							onSvgHover={this.onSvgHover}
							isArabianGrandPrixProduct={
								isArabianGrandPrixProduct
							}
						/>
					) : null}
				</div>
				<div className='times-wrapper'>
					{/* @ts-expect-error */}
					<TourSlotsList
						id={id}
						onStageChange={onStageChange}
						{...tourSlotsListProps}
					/>
				</div>
			</div>
		);
	}
}

export default withCookies(TourTimeSelection);
