import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import withCookies from 'HOC/withCookies';
import { withRouter } from 'next/router';
import { Image } from '@headout/aer';
import {
	setBookingDate,
	setBookingSeatMap,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
} from 'Actions/booking';
import { getImgixUrl } from 'Utils/imageUtils';
import {
	getUser,
	getPricing,
	getProduct,
	getBooking,
	getCurrentCity,
	getSelectedDate,
	getSelectedTime,
	getHost,
} from 'Utils/stateUtils';
import { getTour } from 'Utils/pricingUtils';
import SvgMapDisplay from 'Components/desktop/svgMapDisplay';
import SvgVariantSlotList from 'Components/desktop/svgVariantSlotList';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import EmbedSvg from 'Components/common/embedSVG';
import Conditional from 'Components/common/conditional';
import { bookingFlowPush, bookingFlowReplace } from 'Utils/bookingFlowUtils';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import { strings } from 'Constants/strings';
import { CashbackBlock } from 'Components/common/cashbackBlock';
import {
	getWidthForContainerInPixels,
	getNodeFromClassName,
	getLeftForContainerInPixels,
} from 'Utils/gen';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

class SvgVariantWrapperElement extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		paramLang: PropTypes.string,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		product: PropTypes.object.isRequired,
		location: PropTypes.object.isRequired,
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
		onVariantClick: PropTypes.func.isRequired,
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
					getNodeFromClassName('variant-slots-scrolling-wrapper'),
				) +
				getLeftForContainerInPixels(
					getNodeFromClassName('variant-slots-scrolling-wrapper'),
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
					getNodeFromClassName('variant-slots-scrolling-wrapper'),
				) +
				getLeftForContainerInPixels(
					getNodeFromClassName('variant-slots-scrolling-wrapper'),
				) +
				8
			}px`;
		}
	}

	onSvgClick = tourId => {
		this.setState({
			highlightedTourId: Number(tourId),
			hoveredItemData: this.getHoveredItemData(tourId),
		});
	};

	onVariantItemClick = variantId => {
		const { booking, pricing, id, onVariantClick } = this.props;
		const { selectedTime } = booking;
		onVariantClick(Number(id), selectedTime, pricing, Number(variantId));
		this.onVariantStageChange(variantId, false);
	};

	onSvgHover = tourId => {
		if (!(this.state.highlightedTourId === Number(tourId))) {
			this.setState({
				highlightedTourId: Number(tourId),
				hoveredItemData: this.getHoveredItemData(tourId),
			});
		}
	};

	onVariantHover = tourId => {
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

	onVariantStageChange = (variantId, auto) => {
		const { id, paramLang: lang, selectedDate, selectedTime } = this.props;
		const stage = BOOKING_FLOW_STAGE.CHECKOUT;
		const flowParams = {
			id,
			lang,
			stage,
			date: selectedDate,
			time: selectedTime,
			variantId,
		};
		// If only one variant auto selecting, at that time we will replace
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
		const inventoryListForParticularDateTime = inventoryMapByDateTime.getIn(
			[selectedDate, selectedTime],
		);
		const index = inventoryListForParticularDateTime.findIndex(
			item => item.get('tourId') === Number(tourId),
		);
		return index > -1
			? inventoryListForParticularDateTime.get(index)
			: null;
	}

	productPageSvg = require('Static/svg/product-page.svg');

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

	seatIcon = (<EmbedSvg path={this.productPageSvg} symbolID='seat-icon' />);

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
		} = this.props;
		const { highlightedTourId, hoveredItemData } = this.state;
		const { selectedDate, selectedTime } = booking;
		const { tours } = pricing;
		const tourIds = tours.map(tour => tour.get('id')).toArray();
		let highlightedTour = null;
		if (highlightedTourId) {
			highlightedTour = getTour(pricing, highlightedTourId);
		}
		return (
			<div className='new-variant-time-selection-wrapper'>
				<div className='general-info-section'>
					<CashbackBlock
						product={product}
						cookies={cookies}
						host={host}
						user={user}
					/>
					<div className='horizontal-align seats-arrangement'>
						<div className='display-flex'>
							{this.seatIcon}
							<LSpan>{strings.SVG_FLOW_VIEW_DESC}</LSpan>
						</div>
					</div>
				</div>
				<div className='variant-seat-times-wrapper'>
					<SvgVariantSlotList
						tourGroupId={id}
						pricing={pricing}
						selectedTime={selectedTime}
						selectedDate={selectedDate}
						onTimeChange={this.onTimeChange}
						onSlotChange={this.onSlotChange}
						onVariantHover={this.onVariantHover}
						onVariantItemClick={this.onVariantItemClick}
						availableSeatsMap={seatMap}
						highlightedTourId={highlightedTourId}
						onRemoveClickedTour={() => this.onSvgClick(0)}
					/>
					<Conditional if={seatSVG}>
						<div className='seat-map-wrapper' ref={this.selfRef}>
							<SvgMapDisplay
								svg={seatSVG}
								className='seat-svg'
								tourIds={tourIds}
								selectedTourId={highlightedTourId}
								hoveredItemData={hoveredItemData}
								onSvgClick={this.onSvgClick}
								onSvgHover={this.onSvgHover}
							/>
							<div className='tour-name'>
								{highlightedTour ? (
									<span>{highlightedTour.get('name')}</span>
								) : null}
							</div>
						</div>
					</Conditional>
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	id: ownProps.router.query.id,
	paramLang: ownProps.router.query.lang,
	location: getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	),
	user: getUser(state),
	pricing: getPricing(state, ownProps.router.query.id),
	product: getProduct(state, ownProps.router.query.id),
	booking: getBooking(state, ownProps.router.query.id),
	currentCity: getCurrentCity(state),
	selectedDate: getSelectedDate(state, ownProps.router.query.id),
	selectedTime: getSelectedTime(state, ownProps.router.query.id),
	seatSVG: state.getIn(['seatSVGs', String(ownProps.router.query.id), 'svg']),
	seatMap: state.hasIn(['seatMap', ownProps.router.query.id])
		? state.getIn(['seatMap', ownProps.router.query.id])
		: null,
	host: getHost(state),
});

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
	onVariantClick(id, time, pricing, variantId) {
		dispatch(setBookingTourId({ id, tourId: parseInt(variantId, 10) }));
		dispatch(
			setBookingSlot({
				id,
				time,
				pricing,
				tourId: parseInt(variantId, 10),
			}),
		);
	},
});

const SvgVariantWrapper = withCookies(
	withRouter(
		connect(mapStateToProps, mapDispatchToProps)(SvgVariantWrapperElement),
	),
);
export default SvgVariantWrapper;
