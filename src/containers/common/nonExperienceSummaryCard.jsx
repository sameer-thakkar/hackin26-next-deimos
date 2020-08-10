import React from 'react';
import Router, { withRouter } from 'next/router';
import Link from 'next/link';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import withCookies from 'HOC/withCookies';
import { connect } from 'react-redux';
import { strings } from 'Constants/strings';
import { formatPrice, formatPriceValue } from 'Utils/gen';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { getFlowType } from 'Utils/bookingFlowUtils';
import LoginWrapper from 'Components/common/loginWrapper';
import {
	getTicketDescription as getTicketDescriptionfromSeatmapUtils,
	getPricesWithSelections as getPricesWithSelectionsfromSeatmapUtils,
} from 'Utils/seatmapUtils';
import {
	Button,
	Container,
	ContainerItem,
	Icon,
	Image,
	TextBlock as Text,
} from '@headout/aer';
import CheckoutSvg from 'Static/svg/desktop/checkoutPage.svg';
import { getImgixUrl } from 'Utils/imageUtils';
import EmbedSVG from 'Components/common/embedSVG';
import {
	getItineraryProductId,
	getProduct,
	getPricing,
	getBooking,
	getUser,
	getSelectedDate,
	getSelectedTime,
	getBreakup,
	getBreakupFetchingStatus,
	getHost,
	getDomainConfig,
} from 'Utils/stateUtils';
import PlatformUtils from 'Utils/platformUtils';
import lock from 'Static/svg/desktop/lock.svg';
import HeaderLoginBoxWrapper from '../desktop/headerLoginBoxWrapper';
import Tooltip from 'Components/common/toolTip';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { read } from 'Utils/localStoreUtils';
import {
	BOOKING_FLOW_TYPE,
	PLATFORM,
	PROFILE_PAGE_TAB,
} from 'Constants/constants';
import {
	showBoosterOnBookingSummary,
	showDateTimeOnBookingSummary,
	showVariantInfoOnBookingSummary,
} from 'Utils/checkoutScreenUtils';
import { getAddressAsString } from 'Utils/productUtils';
import {
	getSlotDescription,
	getTicketDescription as getTicketDescriptionfromBookingUtils,
	getScheduleInfo,
	getPriceProfile,
	getPricesWithSelections as getPricesWithSelectionsfromBookingUtils,
} from 'Utils/bookingUtils';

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
		bookingId: PropTypes.number,
		isSelfCreditProduct: PropTypes.bool,
		isGiftCreditProduct: PropTypes.bool,
		isConfirmationStage: PropTypes.bool,
		isDiscountedFutureProduct: PropTypes.bool,
	};

	state = {
		isTooltipOpen: false,
	};

	componentDidMount() {
		const { pricing } = this.props;
		this.flowType = getFlowType(pricing);
	}

	getTicketDescription = () =>
		getTicketDescriptionfromSeatmapUtils(
			this.props.booking,
			this.props.pricing,
		);

	getBookingCardInfo = () => {
		const { product, booking, pricing } = this.props;

		const { name, averageRating: avgRating } = product;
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

		const profileType = priceProfile.get('type');
		const { reviewCount } = product;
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

	helpIcon = (
		<Container align='center'>
			<ContainerItem tailwind='ml-1'>
				<EmbedSVG
					path={CheckoutSvg}
					symbolID='help-black'
					className='cursor-pointer w-2 h-2 mb-.25'
				/>
			</ContainerItem>
		</Container>
	);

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
		const { currency } = this.props.product;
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

	renderBonusBlock = bonusAmount => {
		return PlatformUtils.isDesktop() ? (
			<Container tailwind='mt-2' align='center'>
				<ContainerItem>
					<Image
						src={getImgixUrl({
							url:
								'https://cdn-s3.headout.com/assets/gif/money.gif',
						})}
						width={3}
						height={3}
					/>
				</ContainerItem>
				<ContainerItem tailwind='ml-1'>
					<Text size='1' family='ui'>
						{bonusAmount}
						{
							strings.GIFT_CREDIT_SECTION.CONFIRMATION_PAGE
								.BONUS_AMOUNT
						}
					</Text>
				</ContainerItem>
			</Container>
		) : (
			<div className='non-experience-cashback-main-container'>
				<Image
					src={getImgixUrl({
						url: 'https://cdn-s3.headout.com/assets/gif/money.gif',
					})}
					width={3}
					height={3}
				/>
				<LSpan className='bonus-text'>
					{bonusAmount}
					{strings.GIFT_CREDIT_SECTION.CONFIRMATION_PAGE.BONUS_AMOUNT}
				</LSpan>
			</div>
		);
	};

	renderPricingBlock = () => {
		const {
			product,
			booking,
			isSelfCreditProduct,
			isGiftCreditProduct,
			isDiscountedFutureProduct,
		} = this.props;
		const { currency, precision } = product;
		const {
			bookingResponse: { pricePayableUsd, totalCashback },
		} = booking;
		const bonusAmount = `$${
			Number.isInteger(totalCashback - pricePayableUsd)
				? totalCashback - pricePayableUsd
				: (totalCashback - pricePayableUsd).toFixed(precision || 2)
		} `;
		return (
			<div>
				<hr className='border-chalk mt-3' />
				{isDiscountedFutureProduct &&
					this.renderPricePerUserSelection()}
				<Conditional if={isDiscountedFutureProduct}>
					<hr className='border-chalk mt-3' />
				</Conditional>
				{this.renderPricingInfo({
					label: strings.TOTAL_PAID,
					price: `$${formatPriceValue(pricePayableUsd, currency)}`,
					textWeight: 'bold',
				})}
				<Conditional if={isSelfCreditProduct || isGiftCreditProduct}>
					{this.renderBonusBlock(bonusAmount)}
				</Conditional>
			</div>
		);
	};

	renderLoginButton = showWrapper => {
		const { user } = this.props;
		const { isTooltipOpen } = this.state;
		const loginPromptSection = (
			<div>
				<LH2 className='login-modal-title'>
					{strings.LOGIN_MODAL.TITLE}
				</LH2>
				<LP className='login-modal-subtitle'>
					{strings.LOGIN_MODAL.SUBTITLE}
				</LP>
				<LoginWrapper user={user} />
			</div>
		);
		return (
			<Button
				width='full'
				tailwind='mt-3'
				handleClick={this.handleLoginUserClick}
				id='checkout-book-button'
			>
				<Container justify='center' align='center'>
					<ContainerItem>
						<Icon src={lock} height={2} />
					</ContainerItem>
					<Conditional if={showWrapper && PlatformUtils.isDesktop()}>
						<ContainerItem>
							<HeaderLoginBoxWrapper
								checkoutFlow={true}
								isSelfCreditProduct={
									this.props.isSelfCreditProduct
								}
							/>
						</ContainerItem>
					</Conditional>
					<Conditional if={!PlatformUtils.isDesktop()}>
						<ContainerItem tailwind='ml-1'>
							<Text color='white' weight='bold'>
								{
									strings.SELF_CREDIT_SECTION
										.CONFIRMATION_PAGE.CTA_TEXT
								}
							</Text>
						</ContainerItem>
						<Conditional if={isTooltipOpen}>
							<Tooltip
								position={'bc'}
								className='info-item-tooltip-container'
								show={isTooltipOpen}
							>
								{loginPromptSection}
							</Tooltip>
						</Conditional>
					</Conditional>
				</Container>
			</Button>
		);
	};

	renderVariantInfo = () => {
		const { ticketDesc } = this.getBookingCardInfo();

		if (!ticketDesc || ticketDesc.length < 1) return null;
		const { productTags } = this.props;

		return (
			<Conditional if={showVariantInfoOnBookingSummary(productTags)}>
				<Container tailwind='mt-3'>
					<ContainerItem
						tailwind={'align-center'}
						style={{ minWidth: 24 }}
					>
						<EmbedSVG
							path={CheckoutSvg}
							symbolID='ticket'
							className='w-2 h-2'
						/>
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
		const { slotDesc } = this.getBookingCardInfo();
		const { productTags } = this.props;
		return (
			<Conditional if={showDateTimeOnBookingSummary(productTags)}>
				<Container tailwind='mt-2'>
					<ContainerItem style={{ minWidth: 24 }}>
						<EmbedSVG
							path={CheckoutSvg}
							symbolID='calendar'
							className='w-2 h-2 mt-.25'
						/>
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
						<EmbedSVG
							path={CheckoutSvg}
							symbolID='star'
							className='w-2 h-2'
						/>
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
			'p-2': PlatformUtils.isDesktop(),
			border: PlatformUtils.isDesktop(),
		});
		const {
			loginConfig: { showWrapper },
			isSelfCreditProduct,
			isDiscountedFutureProduct,
			user,
			bookingId,
		} = this.props;
		return (
			<>
				<div
					className={`w-full ${summaryCardClassName} border-chalk rounded-lg non-experience-summary-card-container`}
				>
					{this.renderTopSection()}
					{this.renderVariantInfo()}
					{this.renderSidebarBoosterInfo()}
					{this.renderPricingBlock()}
					{isSelfCreditProduct && this.renderLoginButton(showWrapper)}
					<Conditional if={!!user && isDiscountedFutureProduct}>
						<>
							<hr className='border-chalk mt-3' />
							<div className='view-booking'>
								<Link
									href={`/profile/${PROFILE_PAGE_TAB.BOOKING}?tab=UPCOMING&orderId=${bookingId}`}
								>
									<a>
										<LSpan>
											{strings.BPOC_VIEW_RESERVATION}
										</LSpan>
									</a>
								</Link>
							</div>
						</>
					</Conditional>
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
