import React from 'react';
import Router, { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import withCookies from 'HOC/withCookies';
import { connect } from 'react-redux';
import { strings } from 'Constants/strings';
import { formatPrice, formatPriceValue } from 'Utils/gen';
import Conditional from 'Components/common/conditional';
import { getFlowType } from 'Utils/bookingFlowUtils';
import {
	getPricesWithSelections as getPricesWithSelectionsfromSeatmapUtils,
	getTicketDescription as getTicketDescriptionfromSeatmapUtils,
} from 'Utils/seatmapUtils';
import {
	Container,
	ContainerItem,
	Image,
	TextBlock as Text,
} from '@headout/aer';
import { getImgixUrl } from 'Utils/imageUtils';
import {
	getBooking,
	getBreakup,
	getBreakupFetchingStatus,
	getDomainConfig,
	getHost,
	getItineraryProductId,
	getPricing,
	getProduct,
	getSelectedDate,
	getSelectedTime,
	getUser,
} from 'Utils/stateUtils';
import PlatformUtils from 'Utils/platformUtils';
import { read } from 'Utils/localStoreUtils';
import { BOOKING_FLOW_TYPE, PLATFORM } from 'Constants/constants';
import {
	showBoosterOnBookingSummary,
	showDateTimeOnBookingSummary,
	showTourInfoOnBookingSummary,
} from 'Utils/checkoutScreenUtils';
import { getAddressAsString } from 'Utils/productUtils';
import {
	getPriceProfile,
	getPricesWithSelections as getPricesWithSelectionsfromBookingUtils,
	getScheduleInfo,
	getSlotDescription,
	getTicketDescription as getTicketDescriptionfromBookingUtils,
} from 'Utils/bookingUtils';

import {
	CalendarSvg,
	StarSvg,
	TicketSvg,
} from 'Assets/svg/desktop/checkoutPage';

class NonExperienceSummaryCard extends React.Component {
	static propTypes = {
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		user: PropTypes.object,
		onEditClick: PropTypes.func,
		bookingStatus: PropTypes.string,
		onBookNowClick: PropTypes.func.isRequired,
		breakup: PropTypes.object,
		fetchingStatus: PropTypes.bool,
		loginConfig: PropTypes.object.isRequired,
		bookButtonLockStatus: PropTypes.bool.isRequired,
		getProcessedData: PropTypes.func,
		cookies: PropTypes.object.isRequired,
		host: PropTypes.string.isRequired,
		checkboxState: PropTypes.bool.isRequired,
		onCheckboxToggle: PropTypes.func.isRequired,
		productTags: PropTypes.array,
		isConfirmationStage: PropTypes.bool,
	};

	state = {
		isTooltipOpen: false,
	};

	componentDidMount() {
		const { pricing } = this.props;
		this.flowType = getFlowType(pricing);
		this.isDesktop = PlatformUtils.isDesktop();
	}

	getTicketDescription = () =>
		getTicketDescriptionfromSeatmapUtils(
			this.props.booking,
			this.props.pricing,
		);

	getBookingCardInfo = () => {
		const { product, booking, pricing } = this.props;
		const { name, averageRating: avgRating, reviewCount } = product;
		const address = getAddressAsString(product);
		const slotDesc = getSlotDescription(booking, pricing);
		const ticketDesc =
			this.flowType === BOOKING_FLOW_TYPE.SEATMAP
				? getTicketDescriptionfromSeatmapUtils(booking, pricing)
				: getTicketDescriptionfromBookingUtils(booking, pricing);
		const scheduleInfo = getScheduleInfo(booking, pricing);
		const priceProfile = getPriceProfile(pricing, booking);
		const pricesWithSelections =
			this.flowType === BOOKING_FLOW_TYPE.SEATMAP
				? getPricesWithSelectionsfromSeatmapUtils(booking)
				: getPricesWithSelectionsfromBookingUtils(
						pricing,
						booking,
						priceProfile,
				  );
		const profileType = priceProfile?.get('type');
		const imageUrl =
			product &&
			product.get('imageUploads') &&
			product.get('imageUploads').get(0)
				? product.get('imageUploads').get(0).get('url')
				: null;

		return {
			name,
			imageUrl,
			address,
			slotDesc,
			ticketDesc,
			scheduleInfo,
			pricesWithSelections,
			profileType,
			avgRating,
			reviewCount,
		};
	};

	handleLoginUserClick = () => {
		const platform = read(PLATFORM.QUERY)
			? read(PLATFORM.QUERY).toString()
			: '';
		if (platform === PLATFORM.APPS) {
			Router.push('/app/login');
		} else {
			this.setState({
				isTooltipOpen: !this.state.isTooltipOpen,
			});
		}
	};

	renderPricePerUserSelection = () => {
		const {
			product: { currency },
		} = this.props;
		const { pricesWithSelections, profileType } = this.getBookingCardInfo();

		if (pricesWithSelections.length === 0) {
			return this.renderPricingInfo({
				label: ` ${strings.PMPCMN_NO_TICKETS_MESSAGE}`,
				price: ` ${formatPrice(0, currency)}`,
			});
		}

		return pricesWithSelections.map((priceObject, index) => {
			const { number, price, originalPrice } = priceObject;

			const priceToShow = price > originalPrice ? price : originalPrice;
			const totalPriceForSelection =
				priceToShow * (profileType === 'PER_GROUP' ? 1 : number);

			return this.renderPricingInfo({
				label: `${priceObject.number} ${
					priceObject.displayName || priceObject.type
				}`,
				price: `${formatPrice(totalPriceForSelection, currency)}`,
				index,
			});
		});
	};

	renderTopSection = () => {
		const { name, imageUrl } = this.getBookingCardInfo();

		return (
			<Container justify='between'>
				<ContainerItem width='3/4' tailwind={'flex-col'}>
					<Text size='2' family='heading' weight='bold'>
						{name}
					</Text>
				</ContainerItem>
				<ContainerItem width='1/4' tailwind='ml-2'>
					<Image
						src={getImgixUrl({
							url: imageUrl,
							width: 100,
							quality: 25,
						})}
						style={{ maxHeight: 44, width: '100%' }}
						fit='cover'
						tailwind='rounded'
					/>
				</ContainerItem>
			</Container>
		);
	};

	renderPricingInfo = paramsObject => {
		const {
			label,
			price,
			textColor = null,
			textWeight = null,
			topMargin = 3,
			index,
		} = paramsObject;

		return (
			<Container
				tailwind={`mt-${topMargin}`}
				align='center'
				justify='between'
				key={index}
			>
				<ContainerItem>
					<Text
						size='2'
						color={textColor}
						weight={textWeight}
						family='ui'
					>
						{label}
					</Text>
				</ContainerItem>
				<ContainerItem>
					<Text
						size='2'
						color={textColor}
						weight={textWeight}
						family='ui'
					>
						{price}
					</Text>
				</ContainerItem>
			</Container>
		);
	};

	renderPricingBlock = () => {
		const { product, booking } = this.props;
		const { currency } = product;
		const {
			bookingResponse: { pricePayableUsd },
		} = booking;

		return (
			<div>
				<hr className='border-chalk mt-3' />
				{this.renderPricingInfo({
					label: strings.TOTAL_PAID,
					price: `$${formatPriceValue(pricePayableUsd, currency)}`,
					textWeight: 'bold',
				})}
			</div>
		);
	};

	renderTourInfo = () => {
		const { ticketDesc } = this.getBookingCardInfo();

		if (!ticketDesc || ticketDesc.length < 1) return null;

		const { productTags } = this.props;

		return (
			<Conditional if={showTourInfoOnBookingSummary(productTags)}>
				<Container tailwind='mt-3'>
					<ContainerItem
						tailwind={'align-center'}
						style={{ minWidth: 24 }}
					>
						<TicketSvg className='w-2 h-2' />
					</ContainerItem>
					<ContainerItem>
						<Text size='2' family='content'>
							{ticketDesc}
						</Text>
					</ContainerItem>
				</Container>
			</Conditional>
		);
	};

	renderEventTimeInfo = () => {
		const { productTags } = this.props;
		const { slotDesc } = this.getBookingCardInfo();

		return (
			<Conditional if={showDateTimeOnBookingSummary(productTags)}>
				<Container tailwind='mt-2'>
					<ContainerItem style={{ minWidth: 24 }}>
						<CalendarSvg className='w-2 h-2 mt-.25' />
					</ContainerItem>
					<ContainerItem>
						<Text size='2' family='content'>
							{slotDesc}
						</Text>
					</ContainerItem>
				</Container>
			</Conditional>
		);
	};

	renderRatingInfo = () => {
		const { reviewCount, avgRating } = this.getBookingCardInfo();

		return (
			<Conditional if={reviewCount > 20}>
				<Container tailwind='mt-3' align='center'>
					<ContainerItem>
						<StarSvg className='w-2 h-2' />
					</ContainerItem>
					<ContainerItem tailwind='ml-1'>
						<Text size='2' family='ui'>
							{strings.formatString(
								strings.PMPCMN_RATING,
								avgRating,
								reviewCount,
							)}
						</Text>
					</ContainerItem>
				</Container>
			</Conditional>
		);
	};

	renderSidebarBoosterInfo = () => {
		const { reviewCount } = this.getBookingCardInfo();

		return (
			<Conditional
				if={
					reviewCount &&
					reviewCount > 20 &&
					showBoosterOnBookingSummary(this.props.productTags)
				}
			>
				<hr className='border-chalk mt-3' />
				{this.renderRatingInfo()}
			</Conditional>
		);
	};

	render() {
		const summaryCardClassName = classNames({
			'p-2': this.isDesktop,
			border: this.isDesktop,
		});

		return (
			<>
				<div
					className={`w-full ${summaryCardClassName} border-chalk rounded-lg non-experience-summary-card-container`}
				>
					{this.renderTopSection()}
					{this.renderTourInfo()}
					{this.renderSidebarBoosterInfo()}
					{this.renderPricingBlock()}
				</div>
			</>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const id = getItineraryProductId(state, ownProps.router.query.piid);
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const user = getUser(state);
	const selectedDate = getSelectedDate(state, id);
	const selectedTime = getSelectedTime(state, id);
	const breakup = getBreakup(state, id);
	const fetchingStatus = getBreakupFetchingStatus(state, id);
	const host = getHost(state);

	return {
		product,
		pricing,
		booking,
		user,
		breakup,
		fetchingStatus,
		selectedDate,
		selectedTime,
		host,
		loginConfig: getDomainConfig(state, ['login']),
	};
};

export default withCookies(
	withRouter(connect(mapStateToProps, null)(NonExperienceSummaryCard)),
);
