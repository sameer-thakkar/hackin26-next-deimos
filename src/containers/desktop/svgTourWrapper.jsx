import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { getFontDetailsByLabel, Image } from '@headout/aer';
import withCookies from 'HOC/withCookies';
import { withRouter } from 'next/router';
import {
	setBookingDate,
	setBookingSeatMap,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';
import { getImgixUrl } from 'Utils/imageUtils';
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
import { getTour } from 'Utils/pricingUtils';
import SvgMapDisplay from 'Components/desktop/svgMapDisplay';
import SvgTourSlotList from 'Components/desktop/svgTourSlotList';
import Conditional from 'Components/common/conditional';
import {
	bookingFlowPush,
	bookingFlowReplace,
	getVariantId,
} from 'Utils/bookingFlowUtils';
import { BOOKING_FLOW_STAGE, BOOKING_FLOW_TYPE } from 'Constants/constants';
import { CashbackBlock } from 'Components/common/cashbackBlock';
import {
	getLeftForContainerInPixels,
	getNodeFromClassName,
	getWidthForContainerInPixels,
} from 'Utils/gen';
import { getBaseHost, getLocationObjectFromRouter } from 'Utils/urlUtils';
import { SeatIconSvg } from 'Assets/svg/productPage';
import TYPE_LABELS from 'Static/typography/labels';

import TourSelectionBar from 'Components/desktop/tourSelectionBar';
import { getFlowType, getIsGpMotors } from 'Utils/productUtils';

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
	margin-bottom: ${({ $isMB }) => $isMB && '7.8rem'};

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
`;

class SvgTourWrapperElement extends React.Component {
	static propTypes = {
		id: PropTypes.string,
		paramLang: PropTypes.string,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		product: PropTypes.object,
		location: PropTypes.object,
		currentCity: PropTypes.object,
		seatSVG: PropTypes.string,
		seatMap: PropTypes.object,
		user: PropTypes.object,
		selectedDate: PropTypes.string,
		selectedTime: PropTypes.string,
		onDateChange: PropTypes.func.isRequired,
		onTimeChange: PropTypes.func.isRequired,
		onSlotChange: PropTypes.func.isRequired,
		onSeatMapChange: PropTypes.func.isRequired,
		onTourClick: PropTypes.func.isRequired,
		onVariantChange: PropTypes.func.isRequired,
		cookies: PropTypes.object.isRequired,
		host: PropTypes.string.isRequired,
	};

	state = {
		highlightedTourId: 0,
		hoveredItemData: null,
	};

	componentDidMount() {
		const elem = this.selfRef.current;
		if (elem) {
			elem.style.left = `${
				getWidthForContainerInPixels(
					getNodeFromClassName('tour-slots-scrolling-wrapper'),
				) +
				getLeftForContainerInPixels(
					getNodeFromClassName('tour-slots-scrolling-wrapper'),
				) +
				8
			}px`;
		}
	}

	componentDidUpdate() {
		const elem = this.selfRef.current;
		if (elem) {
			elem.style.left = `${
				getWidthForContainerInPixels(
					getNodeFromClassName('tour-slots-scrolling-wrapper'),
				) +
				getLeftForContainerInPixels(
					getNodeFromClassName('tour-slots-scrolling-wrapper'),
				) +
				8
			}px`;
		}
	}

	onSvgClick = tourId => {
		const {
			booking,
			pricing,
			id,
			onTourClick,
			onVariantChange,
			isGpMotors,
		} = this.props;
		const { selectedTime } = booking;
		this.setState({
			highlightedTourId: Number(tourId),
			hoveredItemData: this.getHoveredItemData(tourId),
		});

		if (isGpMotors) {
			const variantId = getVariantId(pricing, tourId);
			onTourClick(Number(id), selectedTime, pricing, Number(tourId));
			onVariantChange({
				id: Number(id),
				variantId,
				defaultSelection: false,
			});
		}
	};

	onTourItemClick = (tourId, variantId) => {
		const {
			booking,
			pricing,
			id,
			onTourClick,
			onVariantChange,
			isGpMotors,
		} = this.props;
		const { selectedTime } = booking;

		onTourClick(Number(id), selectedTime, pricing, Number(tourId));
		onVariantChange({ id: Number(id), variantId, defaultSelection: false });

		if (isGpMotors) {
			this.setState({
				highlightedTourId: Number(tourId),
				hoveredItemData: this.getHoveredItemData(tourId),
			});
		} else {
			this.onTourStageChange(tourId, variantId, false);
		}
	};

	onSvgHover = tourId => {
		if (!(this.state.highlightedTourId === Number(tourId))) {
			this.setState({
				highlightedTourId: Number(tourId),
				hoveredItemData: this.getHoveredItemData(tourId),
			});
		}
	};

	onTourHover = tourId => {
		if (!(this.state.highlightedTourId === Number(tourId))) {
			this.setState({
				highlightedTourId: Number(tourId),
				hoveredItemData: this.getHoveredItemData(tourId),
			});
		}
	};

	onDateChange = date => {
		const {
			onDateChange,
			product: { id },
		} = this.props;
		onDateChange({ id, date });
	};

	onTimeChange = time => {
		const {
			onTimeChange,
			product: { id },
		} = this.props;
		onTimeChange({ id, time });
	};

	onSlotChange = ({ time, tourId }) => {
		const {
			onSlotChange,
			pricing,
			product: { id },
		} = this.props;
		onSlotChange({ id, pricing, time, tourId });
	};

	onSeatMapChange = ({ seatMapInfo }) => {
		const {
			onSeatMapChange,
			product: { id },
		} = this.props;
		onSeatMapChange({ id, seatMapInfo });
	};

	onTourStageChange = (tourId, variantId, auto) => {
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

	getHoveredItemData(tourId) {
		const { booking, pricing } = this.props;
		const { selectedDate, selectedTime } = booking;
		const { inventoryMapByDateTime } = pricing;
		const inventoryListForParticularDateTime =
			inventoryMapByDateTime?.[selectedDate]?.[selectedTime];
		const index = inventoryListForParticularDateTime.findIndex(
			item => item?.tourId === Number(tourId),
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

	selfRef = React.createRef();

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
			domainConfig,
			isGpMotors,
		} = this.props;
		const { highlightedTourId, hoveredItemData } = this.state;
		const {
			selectedDate,
			selectedTime,
			selectedVariantId,
			selectedTourId,
		} = booking;
		const { tours } = pricing;
		const tourIds = tours.map(tour => tour?.id);
		let highlightedTour = null;
		let selectedTour = null;
		if (highlightedTourId)
			highlightedTour = getTour(pricing, highlightedTourId);
		if (selectedTourId) selectedTour = getTour(pricing, selectedTourId);
		const bookingFlowType = getFlowType(pricing, id);
		const isHeadout = getBaseHost() === 'www.headout.com';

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
				<StyledSvgTourWrapper $isMB={!isHeadout}>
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
							name={domainConfig.name}
							selectedVariantId={selectedVariantId}
							selectedTourId={selectedTourId}
						/>
						<Conditional if={isGpMotors && !!booking}>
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
						<div className='seat-map-wrapper' ref={this.selfRef}>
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
										isGpMotors &&
										(highlightedTour || selectedTour)
									}
								>
									<span>
										{highlightedTour?.variantName ||
											selectedTour?.variantName}
									</span>
								</Conditional>
							</div>
						</div>
					</Conditional>
				</StyledSvgTourWrapper>
			</NewTourTimeSelectionWrapper>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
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
		isGpMotors: getIsGpMotors(id),
	};
};

const mapDispatchToProps = dispatch => ({
	onDateChange({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
	onTimeChange({ id, time }) {
		dispatch(setBookingTime({ id, time }));
	},
	onSlotChange({ id, pricing, time, tourId }) {
		dispatch(setBookingSlot({ id, pricing, time, tourId }));
	},
	onSeatMapChange({ id, seatMapInfo }) {
		dispatch(setBookingSeatMap({ id, seatMapInfo }));
	},
	onTourClick(id, time, pricing, tourId) {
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
