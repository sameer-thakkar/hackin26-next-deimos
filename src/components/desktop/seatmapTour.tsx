import React from 'react';
import { connect } from 'react-redux';
import Router from 'next/router';
import PropTypes from 'prop-types';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import withCookies from 'HOC/withCookies';

import HorizontalDateList from 'Containers/common/horizontalDateList';
import Logo from 'Containers/common/logo';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { VerticalLineSvg } from 'Assets/svg/bookingPage';

import { trackEvent } from 'Utils/analytics';
import { bookingFlowPush, getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { isLttShow } from 'Utils/bookingUtils';
import { format, localDateToJsDate } from 'Utils/dateUtils';
import { getDomainConfig } from 'Utils/stateUtils';

import { setBookingVariantId } from 'Actions/booking';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { notify } from '../common/notify';
import SeatmapTourBase from '../common/seatmapTour';

import FilterTime from './filterTime';
import SeatmapTimeSelection from './seatmapTimeSelection';

const BookingPageHeader = styled.div`
	background-color: ${colors.GREY_DS.G2};
	height: 14.4rem;
	padding: 2.4rem 0 1.6rem;

	.booking-slot {
		height: 100%;
	}

	.booking-slot-left {
		margin-top: 0.8rem;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}

	.product-name-date-wrapper {
		display: flex;
		align-items: center;
		margin-top: 2rem;

		.product-name-wrapper {
			margin-top: 0 !important;

			.product-name {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
			}
		}

		.selected-date-wrapper span {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};

			&.edit-button {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
			}
		}

		.vertical-line {
			margin: 0 1.2rem;
		}
	}

	.edit-button {
		cursor: pointer;
		margin-left: 1.2rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
		font-weight: 400 !important;
	}

	.date-small {
		padding: 0.8rem 1.4rem;
		height: 5.4rem;
		border-radius: 0.4rem;

		.day-label span {
			${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_HEAVY)};
		}

		.date-label {
			padding: 0;
		}

		&.selected .date-label span,
		.date-label span {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		}

		&.selected {
			background: ${colors.GREY_DS.G3};
		}
	}

	.filter-time {
		padding: 0.4rem 1.2rem !important;
		border: none;

		span {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		}

		&.selected {
			background-color: ${colors.GREY_DS.G3};
		}
	}

	.scroll-next-wrapper,
	.scroll-prev-wrapper {
		width: 4.5rem;
	}

	.time-listing {
		margin-right: -1.9rem;
	}

	.scroll-prev,
	.scroll-next {
		width: 2.4rem;
		height: 2.4rem;
		margin-top: 0.6rem;
	}

	.scroll-prev svg,
	.scroll-next svg {
		width: 2.4rem !important;
		height: 2.4rem !important;
	}

	.scroll-prev {
		left: unset;
	}

	.scroll-next {
		right: unset;
	}

	.date-list-small {
		.scroll-next-wrapper,
		.scroll-prev-wrapper {
			width: 2.4rem;
		}
	}
`;

class SeatmapTour extends SeatmapTourBase {
	// @ts-expect-error TS(2416): Property 'state' in type 'SeatmapTour' is not assi... Remove this comment to see the full error message
	state = {
		isCalendarOpen: false,
	};

	static propTypes = {
		cookies: PropTypes.object,
	};

	componentDidMount() {
		// @ts-expect-error TS(2339): Property 'bookingFlowMountTime' does not exist on ... Remove this comment to see the full error message
		const { bookingFlowMountTime } = this.props;
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEATMAP.PAGE_LOADED,
			[ANALYTICS_PROPERTIES.LOAD_TIME]: Date.now() - bookingFlowMountTime,
		});
	}

	onGoBackClicked = () => {
		Router.back();
	};

	removedSeatWithId = (id: any) => {
		notify.show(strings.VPSM_SEAT_REMOVED, 'success', 2000);
		// @ts-expect-error TS(2339): Property 'currentSelectedSeats' does not exist on ... Remove this comment to see the full error message
		const { currentSelectedSeats } = this.state || {};
		if (
			(this as any).seatmapIframe &&
			(this as any).seatmapIframe.contentWindow &&
			currentSelectedSeats
		) {
			(this as any).seatmapIframe.contentWindow.removeSeat(id);
		}
	};

	submittingSeatsUsingColumn = () => {
		// @ts-expect-error TS(2339): Property 'currentSelectedSeats' does not exist on ... Remove this comment to see the full error message
		const { currentSelectedSeats } = this.state || {};
		if (
			(this as any).seatmapIframe &&
			(this as any).seatmapIframe.contentWindow &&
			currentSelectedSeats &&
			currentSelectedSeats.length > 0
		) {
			this.props.onSeatMapChange({
				seatMapInfo: currentSelectedSeats,
			});
		}
	};

	goToDateSelectionStage = () => {
		const {
			product: { id },
			pricing,
			// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
			mbName,
		} = this.props;
		const stage = BOOKING_FLOW_STAGE.SEATMAP_SELECT;
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEATMAP.EDIT_BUTTON_CLICK,
			[ANALYTICS_PROPERTIES.TGID]: id,
			// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(pricing),
			[ANALYTICS_PROPERTIES.MB_NAME]:
				mbName === 'Headout' ? null : mbName,
		});

		bookingFlowPush({ id, stage });
	};

	getFeedClickUrl = () => {
		// @ts-expect-error TS(2339): Property 'host' does not exist on type 'Readonly<P... Remove this comment to see the full error message
		const { host } = this.props;

		if (host.startsWith('book.')) {
			return `https://${host.replace('book.', 'www.')}`;
		}
		return '/';
	};

	render() {
		const {
			product,
			pricing,
			onTimeChange,
			seatSVG,
			booking,
			availableSeatsMap,
			// @ts-expect-error TS(2339): Property 'onFetchSelectedSeatsValidationDetails' d... Remove this comment to see the full error message
			onFetchSelectedSeatsValidationDetails,
			// @ts-expect-error TS(2339): Property 'selectedSeatsValidationDetails' does not... Remove this comment to see the full error message
			selectedSeatsValidationDetails,
			// @ts-expect-error TS(2339): Property 'onDeleteSeatFromSelectedSeatsValidationD... Remove this comment to see the full error message
			onDeleteSeatFromSelectedSeatsValidationDetails,
			// @ts-expect-error TS(2339): Property 'host' does not exist on type 'Readonly<P... Remove this comment to see the full error message
			host,
		} = this.props;
		const { name, id } = product;
		const { selectedDate, selectedTime } = booking;
		// @ts-expect-error TS(2339): Property 'seatmapLoadStartedTimestamp' does not ex... Remove this comment to see the full error message
		const { isCalendarOpen, seatmapLoadStartedTimestamp } = this.state;
		const isLtt = isLttShow(host);

		return (
			<div className='product-booking-wrapper'>
				<BookingPageHeader className='booking-page-header'>
					<div className='booking-slot'>
						<div className='booking-slot-left'>
							{/* @ts-expect-error TS(2739): Type '{ forceFullyWhitewash: true; clickUrl: strin... Remove this comment to see the full error message */}
							<Logo
								forceFullyWhitewash
								clickUrl={this.getFeedClickUrl()}
							/>
							<div className='product-name-date-wrapper'>
								<div
									className='product-name-wrapper'
									onClick={this.onGoBackClicked}
								>
									<h1 className='product-name'>{name}</h1>
								</div>
								<VerticalLineSvg className='vertical-line' />
								<div
									className='selected-date-wrapper'
									onClick={this.goToDateSelectionStage}
								>
									<span className='selected-date'>
										{format(
											localDateToJsDate(selectedDate),
											'dddd, mmmm d',
										)}
									</span>
									<LSpan className='edit-button'>
										{strings.CMN_EDIT}
									</LSpan>
								</div>
							</div>
						</div>
						<div className='booking-slot-right'>
							<div className='booking-slot-date'>
								<HorizontalDateList
									// @ts-expect-error TS(2769): No overload matches this call.
									id={id}
									selectedDate={selectedDate}
									pricing={pricing}
									onSeatMapDateChange={this.onDateChange}
									isCalendarOpen={isCalendarOpen}
									isSeatMap
									isTourItemWhiteWashed
									onClickMoreDates={() =>
										this.setState({ isCalendarOpen: true })
									}
									onClose={() =>
										this.setState({ isCalendarOpen: false })
									}
									isLtt={isLtt}
								/>
							</div>
							<div className='booking-slot-time'>
								<FilterTime
									pricing={pricing}
									date={selectedDate}
									onTimeChange={onTimeChange}
									filteredTime={selectedTime}
									autoSelect={true}
								/>
							</div>
						</div>
					</div>
				</BookingPageHeader>
				<div className='seatmap-all-elements-wrapper'>
					<SeatmapTimeSelection
						// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
						seatSVG={seatSVG}
						pricing={pricing}
						product={product}
						date={selectedDate}
						booking={booking}
						filteredTime={selectedTime}
						onTimeChange={onTimeChange}
						onSlotChange={this.onSlotChange}
						onVariantChange={this.onVariantChange}
						onSeatMapChange={this.onSeatMapChange}
						availableSeatsMap={availableSeatsMap}
						onDeleteSeatFromSelectedSeatsValidationDetails={
							onDeleteSeatFromSelectedSeatsValidationDetails
						}
						onFetchSelectedSeatsValidationDetails={
							onFetchSelectedSeatsValidationDetails
						}
						selectedSeatsValidationDetails={
							selectedSeatsValidationDetails
						}
						seatmapLoadStartedTimestamp={
							seatmapLoadStartedTimestamp
						}
					/>
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state: any) => {
	const { name } = getDomainConfig(state);
	return { mbName: name };
};

const mapDispatchToProps = {
	onVariantChange: setBookingVariantId,
};

export default connect(
	mapStateToProps,
	mapDispatchToProps,
)(withCookies(SeatmapTour));
