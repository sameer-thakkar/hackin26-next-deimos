import React from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';
import styled from 'styled-components';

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

const SelectionSummary = styled.div`
	display: ${({ $isArabianGrandPrixProduct }) =>
		$isArabianGrandPrixProduct ? 'none' : 'grid'};
	grid-template-columns: 1fr auto;
	justify-content: space-between;
	padding: 1.6rem 2.4rem;
	border-bottom: 0.01rem solid ${colors.GREY_DS.G6};
`;

const IconTextWrapper = styled.div`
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

	onTourHover = (tourId, time) => {
		if (this.state.highlightedTourId !== Number(tourId)) {
			this.setState({
				highlightedTourId: Number(tourId),
				seatmapData: this.getCorrespondingSeatMapData(tourId, time),
			});
		}
	};

	onTimeSlotChange = ({ time, defaultSelection }) => {
		this.props.onTimeChange(time, defaultSelection);
	};

	sendAnalyticsEvent = () => {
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
			id,
			pricing,
			date,
			seatSVG,
			onSlotChange,
			onStageChange,
			filteredTime,
			booking,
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
		const uniqueScheduleInfos = scheduleInfoList.reduce((list, cur) => {
			if (list.indexOf(cur) === -1) {
				list.push(cur);
			}
			return list;
		}, []);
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

		const tourIds = tours.map(tour => tour?.id);

		const getSelectedDateTime = () => {
			const constructedDateTimeData = getConstructedDateTimeData(
				booking,
				pricing,
			);

			return constructedDateTimeData.timeWithoutSeconds
				? `${constructedDateTimeData.timeWithoutSeconds}, ${constructedDateTimeData.expandedDate}`
				: `${constructedDateTimeData.expandedDate}`;
		};

		const trackEditButtonClick = type => {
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
