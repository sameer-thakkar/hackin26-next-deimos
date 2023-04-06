import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled, { css } from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel, Image } from '@headout/aer';

import withCookies from 'HOC/withCookies';

import { CashbackBlock } from 'Components/common/cashbackBlock';
import Conditional from 'Components/common/conditional';
import SvgMapDisplay from 'Components/desktop/svgMapDisplay';
import SvgTourSlotList from 'Components/desktop/svgTourSlotList';
import TourSelectionBar from 'Components/desktop/tourSelectionBar';

import { SeatIconSvg } from 'Assets/svg/productPage';

import {
	bookingFlowPush,
	bookingFlowReplace,
	checkIfArabianGrandPrixProduct,
	checkIfGrandPrixProduct,
	getVariantId,
} from 'Utils/bookingFlowUtils';
import { getImgixUrl } from 'Utils/imageUtils';
import { getTour } from 'Utils/pricingUtils';
import { getFlowType } from 'Utils/productUtils';
import {
	getBooking,
	getCurrentCity,
	getDomainConfig,
	getHost,
	getPricing,
	getProduct,
	getSelectedDate,
	getSelectedTime,
	getUser,
} from 'Utils/stateUtils';
import { getBaseHost, getLocationObjectFromRouter } from 'Utils/urlUtils';

import {
	setBookingDate,
	setBookingSeatMap,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { BOOKING_FLOW_STAGE, BOOKING_FLOW_TYPE } from 'Constants/constants';

import TYPE_LABELS from 'Static/typography/labels';

const NewTourTimeSelectionWrapper = styled.div`
	.cashback-info-section {
		img {
			height: 2.4rem !important;
			width: 2.4rem !important;
		}
	}

	.tooltip-container {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		align-items: center;

		svg {
			margin-left: 0.4rem !important;
		}
	}

	.tour-slots-scrolling-wrapper {
		border-top: none !important;
	}
`;

const StyledSvgTourWrapper = styled.div`
	display: flex;
	justify-content: space-between;
	gap: 4rem;
	margin-bottom: ${({
		// @ts-expect-error TS(2339): Property '$isMB' does not exist on type 'Pick<Deta... Remove this comment to see the full error message
		$isMB,
	}) => $isMB && '7.8rem'};

	.tour-slots-scrolling-wrapper {
		border-top: solid 1px #eeeff2;
	}

	.seat-map-wrapper {
		width: 100%;
		margin-top: -12em;
		padding: 0;
		position: sticky;
		top: 40%;
		height: fit-content;
		max-width: 544px;
		max-height: 544px;
		flex-grow: 1;

		.svg-map-display-wrapper {
			height: 100%;
			width: 100%;
			max-height: none;

			.seating-chart-svg {
				width: 100%;

				svg {
					height: 100%;
					width: 100%;
					display: block;
					margin: auto;
				}
			}
		}

		.tour-name {
			height: 4rem;
			margin: 1em 2em 1em 0;
			text-align: center;

			span {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
			}
		}
	}

	.times-wrapper {
		height: calc(100vh - 14.4rem);
		flex: 1;
		max-width: 120em;
		overflow-y: auto;
		margin: auto;

		.schedule-info {
			background: #f2f2f2;
			display: inline-block;
			border-radius: 3px;
			padding: 0.8em 1.8em;
			margin: 1em 3em 1em 0;
		}

		.scroll-indicator {
			position: absolute;
			left: 50%;
			transform: translateX(-50%);
		}
	}

	.tour-slots-outer-wrapper {
		max-height: 1000em;
		transition: all 0.3s ease-in-out;
		border-bottom: 1px solid #e7e7e7;

		&:last-child {
			border-bottom: none;
		}

		&.hidden {
			max-height: 0;
			opacity: 0;
		}
	}

	${({
		// @ts-expect-error TS(2339): Property '$isArabianGrandPrixProduct' does not exi... Remove this comment to see the full error message
		$isArabianGrandPrixProduct,
	}) =>
		$isArabianGrandPrixProduct &&
		css`
			justify-content: flex-start;

			.seat-map-wrapper {
				margin-top: 0;
				max-width: 100%;
			}
		`};
`;

type SvgTourWrapperElementProps = {
	id?: string;
	paramLang?: string;
	pricing?: any;
	booking?: any;
	product?: any;
	location?: any;
	currentCity?: any;
	seatSVG?: string;
	seatMap?: any;
	user?: any;
	selectedDate?: string;
	selectedTime?: string;
	onDateChange: (...args: any[]) => any;
	onTimeChange: (...args: any[]) => any;
	onSlotChange: (...args: any[]) => any;
	onSeatMapChange: (...args: any[]) => any;
	onTourClick: (...args: any[]) => any;
	onVariantChange: (...args: any[]) => any;
	cookies: any;
	host: string;
};

type SvgTourWrapperElementState = any;

class SvgTourWrapperElement extends React.Component<
	SvgTourWrapperElementProps,
	SvgTourWrapperElementState
> {
	state = {
		highlightedTourId: 0,
		hoveredItemData: null,
	};

	onSvgClick = (tourId: any) => {
		const { booking, pricing, id, onTourClick, onVariantChange } =
			this.props;
		const { selectedTime } = booking;
		this.setState({
			highlightedTourId: Number(tourId),
			hoveredItemData: this.getHoveredItemData(tourId),
		});

		if (checkIfGrandPrixProduct(id)) {
			const variantId = getVariantId(pricing, tourId);
			onTourClick(Number(id), selectedTime, pricing, Number(tourId));
			onVariantChange({
				id: Number(id),
				variantId,
				defaultSelection: false,
			});
		}
	};

	onTourItemClick = (tourId: any, variantId: any) => {
		const { booking, pricing, id, onTourClick, onVariantChange } =
			this.props;
		const { selectedTime } = booking;

		onTourClick(Number(id), selectedTime, pricing, Number(tourId));
		onVariantChange({ id: Number(id), variantId, defaultSelection: false });

		if (checkIfGrandPrixProduct(id)) {
			this.setState({
				highlightedTourId: Number(tourId),
				hoveredItemData: this.getHoveredItemData(tourId),
			});
		} else {
			this.onTourStageChange(tourId, variantId, false);
		}
	};

	onSvgHover = (tourId: any) => {
		if (!(this.state.highlightedTourId === Number(tourId))) {
			this.setState({
				highlightedTourId: Number(tourId),
				hoveredItemData: this.getHoveredItemData(tourId),
			});
		}
	};

	onTourHover = (tourId: any) => {
		if (!(this.state.highlightedTourId === Number(tourId))) {
			this.setState({
				highlightedTourId: Number(tourId),
				hoveredItemData: this.getHoveredItemData(tourId),
			});
		}
	};

	onDateChange = (date: any) => {
		const {
			onDateChange,
			product: { id },
		} = this.props;
		onDateChange({ id, date });
	};

	onTimeChange = (time: any) => {
		const {
			onTimeChange,
			product: { id },
		} = this.props;
		onTimeChange({ id, time });
	};

	onSlotChange = ({ time, tourId }: any) => {
		const {
			onSlotChange,
			pricing,
			product: { id },
		} = this.props;
		onSlotChange({ id, pricing, time, tourId });
	};

	onSeatMapChange = ({ seatMapInfo }: any) => {
		const {
			onSeatMapChange,
			product: { id },
		} = this.props;
		onSeatMapChange({ id, seatMapInfo });
	};

	onTourStageChange = (tourId: any, variantId: any, auto: any) => {
		const { id, paramLang: lang, selectedDate, selectedTime } = this.props;
		const stage = BOOKING_FLOW_STAGE.CHECKOUT;
		const flowParams = {
			id,
			lang,
			stage,
			date: selectedDate,
			time: selectedTime,
			tourId,
			variantId,
		};
		// If only one tour auto selecting, at that time we will replace
		if (auto) {
			bookingFlowReplace(flowParams);
		} else {
			bookingFlowPush(flowParams);
		}
	};

	getHoveredItemData(tourId: any) {
		const { booking, pricing } = this.props;
		const { selectedDate, selectedTime } = booking;
		const { inventoryMapByDateTime } = pricing;
		const inventoryListForParticularDateTime =
			inventoryMapByDateTime?.[selectedDate]?.[selectedTime];
		const index = inventoryListForParticularDateTime?.findIndex(
			(item: any) => item?.tourId === Number(tourId),
		);
		return index > -1 ? inventoryListForParticularDateTime?.[index] : null;
	}

	cashWings = (
		<Image
			src={getImgixUrl({
				url: 'https://cdn-s3.headout.com/assets/gif/money.gif',
			})}
			width={3}
			height={3}
			tailwind='mr-.75'
		/>
	);

	seatIcon = (<SeatIconSvg />);

	render() {
		const {
			product,
			pricing,
			booking,
			id,
			seatSVG,
			seatMap,
			user,
			cookies,
			host,
			// @ts-expect-error TS(2339): Property 'domainConfig' does not exist on type 'Re... Remove this comment to see the full error message
			domainConfig,
		} = this.props;
		const { highlightedTourId, hoveredItemData } = this.state;
		const {
			selectedDate,
			selectedTime,
			selectedVariantId,
			selectedTourId,
		} = booking;
		const { tours } = pricing;
		const tourIds = tours.map((tour: any) => tour?.id);
		let highlightedTour = null;
		let selectedTour = null;
		if (highlightedTourId)
			highlightedTour = getTour(pricing, highlightedTourId);
		if (selectedTourId) selectedTour = getTour(pricing, selectedTourId);
		// @ts-expect-error TS(2554): Expected 1 arguments, but got 2.
		const bookingFlowType = getFlowType(pricing, id);
		const isHeadout = getBaseHost() === 'www.headout.com';
		const isGrandPrixProduct = checkIfGrandPrixProduct(id);
		const { variantName } = highlightedTour || selectedTour || {};

		return (
			<NewTourTimeSelectionWrapper className='new-tour-time-selection-wrapper'>
				<div className='general-info-section'>
					<CashbackBlock
						product={product}
						cookies={cookies}
						host={host}
						user={user}
					/>
				</div>
				<StyledSvgTourWrapper
					// @ts-expect-error TS(2769): No overload matches this call.
					$isMB={!isHeadout}
					$isArabianGrandPrixProduct={checkIfArabianGrandPrixProduct(
						id,
					)}
				>
					<div>
						<SvgTourSlotList
							tourGroupId={id}
							pricing={pricing}
							selectedTime={selectedTime}
							selectedDate={selectedDate}
							onTimeChange={this.onTimeChange}
							onSlotChange={this.onSlotChange}
							onTourHover={this.onTourHover}
							onTourItemClick={this.onTourItemClick}
							availableSeatsMap={seatMap}
							highlightedTourId={highlightedTourId}
							onRemoveClickedTour={() => this.onSvgClick(0)}
							// @ts-expect-error TS(2769): No overload matches this call.
							name={domainConfig.name}
							selectedVariantId={selectedVariantId}
							selectedTourId={selectedTourId}
						/>

						<Conditional if={isGrandPrixProduct && !!booking}>
							<TourSelectionBar
								id={id}
								selectedTourId={selectedTourId}
								selectedDate={selectedDate}
								selectedTime={selectedTime}
								selectedDateFormat={'ddd, MMM DD'}
								isSingleTour={true}
								isSingleTime={true}
								marginTop={true}
								displaySelection={
									bookingFlowType !==
									BOOKING_FLOW_TYPE.SEATMAP
								}
								onClick={() =>
									this.onTourStageChange(
										selectedTourId,
										selectedVariantId,
										false,
									)
								}
							/>
						</Conditional>
					</div>

					<Conditional if={seatSVG}>
						<div className='seat-map-wrapper'>
							{/* @ts-expect-error TS(2769): No overload matches this call. */}
							<SvgMapDisplay
								svg={seatSVG}
								className='seat-svg'
								tourIds={tourIds}
								selectedTourId={
									highlightedTourId === 0
										? selectedTourId
										: highlightedTourId
								}
								hoveredItemData={hoveredItemData}
								onSvgClick={this.onSvgClick}
								onSvgHover={this.onSvgHover}
							/>
							<div className='tour-name'>
								<Conditional
									if={
										isGrandPrixProduct &&
										(highlightedTour || selectedTour)
									}
								>
									<span>{variantName}</span>
								</Conditional>
							</div>
						</div>
					</Conditional>
				</StyledSvgTourWrapper>
			</NewTourTimeSelectionWrapper>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { id } = ownProps.router.query;

	return {
		id,
		paramLang: ownProps.router.query.lang,
		location: getLocationObjectFromRouter(
			ownProps.router.query,
			ownProps.router.pathname,
			ownProps.router.asPath,
		),
		user: getUser(state),
		pricing: getPricing(state, id),
		product: getProduct(state, id),
		booking: getBooking(state, id),
		currentCity: getCurrentCity(state),
		selectedDate: getSelectedDate(state, id),
		selectedTime: getSelectedTime(state, id),
		seatSVG: state?.seatSVGs?.[String(id)]?.svg,
		seatMap: state?.seatMap?.id ? state?.seatMap?.id : null,
		host: getHost(state),
		domainConfig: getDomainConfig(state),
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	onDateChange({ id, date }: any) {
		dispatch(setBookingDate({ id, date }));
	},
	onTimeChange({ id, time }: any) {
		// @ts-expect-error TS(2345): Argument of type '{ id: any; time: any; }' is not ... Remove this comment to see the full error message
		dispatch(setBookingTime({ id, time }));
	},
	onSlotChange({ id, pricing, time, tourId }: any) {
		dispatch(setBookingSlot({ id, pricing, time, tourId }));
	},
	onSeatMapChange({ id, seatMapInfo }: any) {
		dispatch(setBookingSeatMap({ id, seatMapInfo }));
	},
	// @ts-expect-error TS(7006): Parameter 'id' implicitly has an 'any' type.
	onTourClick(id, time, pricing, tourId) {
		// @ts-expect-error TS(2345): Argument of type '{ id: any; tourId: number; }' is... Remove this comment to see the full error message
		dispatch(setBookingTourId({ id, tourId: parseInt(tourId, 10) }));
		dispatch(
			setBookingSlot({
				id,
				time,
				pricing,
				tourId: parseInt(tourId, 10),
			}),
		);
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onVariantChange({ id, variantId, defaultSelection }) {
		dispatch(
			setBookingVariantId({
				id,
				variantId: Number(variantId),
				defaultSelection,
			}),
		);
	},
});

const SvgTourWrapper = withCookies(
	withRouter(
		connect(mapStateToProps, mapDispatchToProps)(SvgTourWrapperElement),
	),
);
export default SvgTourWrapper;
