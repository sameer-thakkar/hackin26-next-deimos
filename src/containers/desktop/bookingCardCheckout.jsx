import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'react-router';
import { Cookies, withCookies } from 'react-cookie';
import { connect } from 'react-redux';
import { strings } from 'Constants/strings';
import {
	BookingCardCheckout as BookingCardCheckoutBase,
	mapDispatchToProps,
	mapStateToProps,
} from '../common/bookingCardCheckout';
import BookingUtils from 'Utils/bookingUtils';
import Sticky from 'Components/core/common/sticky';
import {
	getCurrency,
	getExtraChargesList,
	getPriceBreakup,
} from 'Utils/breakupUtils';
import ProductUtils from 'Utils/productUtils';
import LoginWrapper from 'Components/common/loginWrapper';
import Conditional from 'Components/core/common/conditional';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { getBookingFlowUrl, getFlowType } from 'Utils/bookingFlowUtils';
import { BOOKING_FLOW_STAGE, BOOKING_FLOW_TYPE } from 'Constants/constants';
import SeatmapUtils from 'Utils/seatmapUtils';
import Gen from 'Utils/gen';
import CheckoutBookButton from 'Components/desktop/checkoutBookButton';
import {
	Container,
	ContainerItem,
	Icon,
	Image,
	Link,
	TextBlock as Text,
} from '@headout/aer';
import calendar from '../../../static/svg/desktop/calendar';
import ticket from '../../../static/svg/desktop/ticket';
import star from '../../../static/svg/desktop/star';
import tick from '../../../static/svg/desktop/tick';
import checkoutSvg from '../../../static/svg/desktop/checkout-page';
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import ImageUtils from 'Utils/imageUtils';
import { showCashbackInfoSection } from 'Utils/hostUtils';
import CheckoutFootnote from 'Components/common/checkoutFootnote';
import LP from 'Components/core/common/localizedTags/localizedParagraph';
import EmbedSVG from 'Components/core/common/embedSVG';
class BookingCardCheckout extends BookingCardCheckoutBase {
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
		onFetchBreakup: PropTypes.func.isRequired,
		bookButtonLockStatus: PropTypes.bool.isRequired,
		getProcessedData: PropTypes.func,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
		host: PropTypes.string.isRequired,
		checkboxState: PropTypes.bool.isRequired,
		onCheckboxToggle: PropTypes.func.isRequired,
	};

	componentDidMount() {
		const {
			booking,
			pricing,
			fetchingStatus,
			onFetchBreakup,
			onFetchSeatmapBreakup,
		} = this.props;
		this.flowType = getFlowType(pricing);
		const { id } = booking;
		const isSeatmap = this.flowType === BOOKING_FLOW_TYPE.SEATMAP;
		if (!fetchingStatus) {
			isSeatmap
				? onFetchSeatmapBreakup({ id, booking, pricing })
				: onFetchBreakup({ id, booking, pricing });
		}
	}

	componentDidUpdate(prevProps) {
		const {
			booking,
			pricing,
			onFetchBreakup,
			onFetchSeatmapBreakup,
		} = this.props;
		const { id } = booking;
		const isSeatmap = this.flowType === BOOKING_FLOW_TYPE.SEATMAP;
		if (
			this.hasUserChanged(prevProps) ||
			this.hasCustomerCountChanged(prevProps) ||
			this.shallApplyPromoCode(this.props)
		) {
			isSeatmap
				? onFetchSeatmapBreakup({ id, booking, pricing })
				: onFetchBreakup({ id, booking, pricing });
		}
	}

	helpIcon = (
		<Container align='center'>
			<ContainerItem tailwind='ml-1'>
				<EmbedSVG
					path={checkoutSvg}
					symbolID={'help-black'}
					className='cursor-pointer checkout-screen-icon'
				/>
			</ContainerItem>
		</Container>
	);

	getTicketDescription = () =>
		SeatmapUtils.getTicketDescription(
			this.props.booking,
			this.props.pricing,
		);

	getBookingCardInfo = () => {
		const { product, booking, pricing } = this.props;

		const { name, averageRating: avgRating } = product;
		const address = ProductUtils.getAddressAsString(product);
		const slotDesc = BookingUtils.getSlotDescription(booking, pricing);
		const ticketDesc =
			this.flowType === BOOKING_FLOW_TYPE.SEATMAP
				? SeatmapUtils.getTicketDescription(booking, pricing)
				: BookingUtils.getTicketDescription(booking, pricing);
		const scheduleInfo = BookingUtils.getScheduleInfo(booking, pricing);
		const priceProfile = BookingUtils.getPriceProfile(pricing, booking);

		const pricesWithSelections =
			this.flowType === BOOKING_FLOW_TYPE.SEATMAP
				? SeatmapUtils.getPricesWithSelections(booking)
				: BookingUtils.getPricesWithSelections(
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
				? product
						.get('imageUploads')
						.get(0)
						.get('url')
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

	renderTopSection = () => {
		const { name, imageUrl } = this.getBookingCardInfo();
		// If no image, text occupies full width
		if (!imageUrl) {
			return (
				<ContainerItem tailwind='ml-1/2'>
					<Text size='2' family='heading' weight='bold'>
						{name}
					</Text>
				</ContainerItem>
			);
		}

		return (
			<Container justify='between'>
				<ContainerItem width='3/4'>
					<Text size='2' family='heading' weight='bold'>
						{name}
					</Text>
				</ContainerItem>
				<ContainerItem width='1/4' tailwind='ml-2'>
					<Image
						src={ImageUtils.getImgixUrl({
							url: imageUrl,
							width: 100,
							quality: 25,
						})}
						style={{ maxHeight: 54, width: '100%' }}
						fit='cover'
						tailwind='rounded'
					/>
				</ContainerItem>
			</Container>
		);
	};

	renderEventTimeInfo = () => {
		const { slotDesc } = this.getBookingCardInfo();
		const {
			product: { id },
		} = this.props;

		const dateEditURL = getBookingFlowUrl({
			productId: id,
		});

		return (
			<Container tailwind='mt-2'>
				<ContainerItem style={{ minWidth: 24 }}>
					<Icon src={calendar} height={2} tailwind='w-2 mt-.25' />
				</ContainerItem>
				<ContainerItem>
					<Text size='2' family='content'>
						{slotDesc}
					</Text>
					<Link tailwind='ml-2' href={dateEditURL}>
						{strings.CMN_EDIT}
					</Link>
				</ContainerItem>
			</Container>
		);
	};

	renderVariantInfo = () => {
		const { ticketDesc } = this.getBookingCardInfo();

		if (!ticketDesc || ticketDesc.length < 1) return null;

		const {
			product: { id },
			selectedDate,
			selectedTime,
		} = this.props;

		let stage = null;

		switch (this.flowType) {
			case BOOKING_FLOW_TYPE.SEATMAP:
				stage = BOOKING_FLOW_STAGE.SEATMAP_SELECT;
				break;
			case BOOKING_FLOW_TYPE.SVG:
				stage = BOOKING_FLOW_STAGE.SVG_SELECT;
				break;
			default:
				stage = BOOKING_FLOW_STAGE.SELECT;
		}

		const lastStageUrl = getBookingFlowUrl({
			productId: id,
			date: selectedDate,
			time: selectedTime,
			stage,
		});

		return (
			<Container tailwind='mt-2'>
				<ContainerItem style={{ minWidth: 24 }}>
					<Icon src={ticket} height={2} tailwind='mt-.25' />
				</ContainerItem>
				<ContainerItem>
					<Text size='2' family='content'>
						{ticketDesc}
					</Text>
					<Link tailwind='ml-2' href={lastStageUrl}>
						{strings.CMN_EDIT}
					</Link>
				</ContainerItem>
			</Container>
		);
	};

	renderRatingInfo = () => {
		const { reviewCount, avgRating } = this.getBookingCardInfo();
		return (
			<Conditional if={reviewCount > 20}>
				<Container tailwind='mt-3' align='center'>
					<ContainerItem>
						<Icon src={star} height={2} />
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

	renderCancellationInfo = () => {
		const { product } = this.props;
		const { hasFreeCancellation } = product;
		return (
			<Conditional if={hasFreeCancellation}>
				<Container tailwind='mt-3' align='center' family='ui'>
					<ContainerItem>
						<Icon src={tick} height={2} />
					</ContainerItem>
					<ContainerItem tailwind='ml-1'>
						<Text size='2' family='content'>
							{strings.PMPCMN_FREE_CANCELLATION}
						</Text>
					</ContainerItem>
				</Container>
			</Conditional>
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

	renderFeesBlock = () => {
		const { breakup } = this.props;
		const currency = getCurrency(breakup);
		const extraChargesList = getExtraChargesList(breakup);
		const { pricesWithSelections } = this.getBookingCardInfo();

		if (pricesWithSelections.length === 0) {
			return null;
		}
		return extraChargesList.map((item, _index) => {
			const { name: itemName, value } = item;
			const valueAsString = Gen.formatPrice(value, currency);
			return (
				<Container tailwind='mt-3' align='center' justify='between'>
					<ContainerItem>
						<Text size='2' family='ui'>
							{itemName}
						</Text>
					</ContainerItem>
					<ContainerItem>
						<Text size='2' family='ui'>
							{valueAsString}
						</Text>
					</ContainerItem>
				</Container>
			);
		});
	};

	renderSidebarBoosterInfo = () => {
		const { product } = this.props;
		const { hasFreeCancellation } = product;
		const { reviewCount } = this.getBookingCardInfo();
		return (
			<Conditional if={reviewCount || hasFreeCancellation}>
				<hr className='border-chalk mt-3' />
				{this.renderRatingInfo()}
				{this.renderCancellationInfo()}
			</Conditional>
		);
	};

	renderCashbackBlock = () => {
		const { cashbackAsString } = this.getBreakupInfo();
		const { user } = this.props;

		const loginPromptSection = (
			<div>
				<LSpan>
					{user
						? strings.formatString(
								strings.BBC_CASHBACK_INFO,
								<b>{cashbackAsString}</b> || '',
						  )
						: strings.formatString(
								strings.BBC_LOGIN_INFO,
								<b>{cashbackAsString}</b> || '',
						  )}
				</LSpan>
				<LoginWrapper user={user} />
			</div>
		);

		return (
			<Container tailwind='mt-2' align='center'>
				<ContainerItem>
					<Image
						src={ImageUtils.getImgixUrl({
							url:
								'https://cdn-s3.headout.com/assets/gif/money.gif',
						})}
						width={3}
						height={3}
					/>
				</ContainerItem>
				<ContainerItem tailwind='ml-1'>
					<Text size='1' family='ui'>
						{strings.CP_BREAKUP_SECTION_TYPES.GET}{' '}
						{cashbackAsString}{' '}
						{strings.CP_BREAKUP_SECTION_TYPES.CASHBACK}
					</Text>
				</ContainerItem>
				<ContainerItem>
					<BreakupItemTooltip
						tooltipHTML={loginPromptSection}
						disableToolTipIcon={false}
						triggerCondition='click'
					>
						{this.helpIcon}
					</BreakupItemTooltip>
				</ContainerItem>
			</Container>
		);
	};

	renderPricePerUserSelection = () => {
		const { breakup } = this.props;
		const currency = getCurrency(breakup);
		const { pricesWithSelections } = this.getBookingCardInfo();

		if (pricesWithSelections.length === 0) {
			return this.renderPricingInfo({
				label: ` ${strings.PMPCMN_NO_TICKETS_MESSAGE}`,
				price: ` ${Gen.formatPrice(0, currency)}`,
			});
		}

		return pricesWithSelections.map((priceObject, index) => {
			const { number, price, originalPrice } = priceObject;

			const priceToShow = price > originalPrice ? price : originalPrice;
			return this.renderPricingInfo({
				label: `${priceObject.number} ${priceObject.displayName ||
					priceObject.type}`,
				price: `${Gen.formatPrice(priceToShow * number, currency)}`,
				index,
			});
		});
	};

	renderPricingBlock = () => {
		const { breakup, host, cookies } = this.props;
		const {
			currency,
			discountAsString,
			inventoryDiscount,
			priceAsString,
			billableCurrency,
			inventoryDiscountAsString,
			cashbackAmount,
			walletCreditsUsed,
			walletCreditsAsString,
		} = this.getBreakupInfo();

		const { pricesWithSelections } = this.getBookingCardInfo();
		const extraChargesList = getExtraChargesList(breakup);
		const showTwoSeparators =
			extraChargesList.length > 0 ||
			breakup.get('usingCoupon') ||
			walletCreditsUsed > 0 ||
			inventoryDiscount >= 0;

		return (
			<div>
				<hr className='border-chalk mt-3' />

				{this.renderPricePerUserSelection()}

				<Conditional if={inventoryDiscount > 0}>
					{this.renderPricingInfo({
						label: strings.CMN_HEADOUT_DISCOUNT,
						price: `- ${inventoryDiscountAsString}`,
						textColor: 'tea-green',
						textMargin: 2,
					})}
				</Conditional>

				<Conditional if={walletCreditsUsed > 0}>
					{this.renderPricingInfo({
						label: strings.PMPCMN_WALLET_USED,
						price: `- ${walletCreditsAsString}`,
						textColor: 'tea-green',
						textMargin: 3,
					})}
				</Conditional>

				<Conditional if={breakup.get('usingCoupon')}>
					{this.renderPricingInfo({
						label: strings.CMN_PROMO_CODE,
						price: `- ${discountAsString}`,
						textColor: 'tea-green',
						textMargin: 3,
					})}
				</Conditional>

				{this.renderFeesBlock()}

				<Conditional if={showTwoSeparators}>
					<hr className='border-daddy-grey mt-3' />
				</Conditional>

				{this.renderPricingInfo({
					label: strings.CP_TOTAL_PAYABLE,
					price: priceAsString,
					textWeight: 'bold',
				})}
				<Conditional
					if={billableCurrency.get('code') !== currency.get('code')}
				>
					<Container tailwind='mt-2' align='center'>
						<ContainerItem>
							<Text size='1' family='ui'>
								{billableCurrency
									? strings.formatString(
											strings.CP_BILLABLE.CURRENCY,
											billableCurrency.get('code'),
									  )
									: null}
							</Text>
						</ContainerItem>

						<ContainerItem>
							<BreakupItemTooltip
								tooltipHTML={
									<LP>
										{billableCurrency
											? strings.formatString(
													strings.CP_BILLABLE
														.DESCRIPTION,
													<b>
														{currency.get('code')}
													</b>,
													<b>
														{billableCurrency.get(
															'code',
														)}
													</b>,
											  )
											: null}
									</LP>
								}
								disableToolTipIcon={false}
								triggerCondition='click'
							>
								{this.helpIcon}
							</BreakupItemTooltip>
						</ContainerItem>
					</Container>
				</Conditional>

				<Conditional if={pricesWithSelections.length === 0}>
					<Text size='2' color='rhapsody' tailwind='mt-3'>
						<LSpan>{strings.PMPCMN_NO_TICKETS_ERROR}</LSpan>
					</Text>
				</Conditional>

				<Conditional
					if={
						showCashbackInfoSection(cookies, host) &&
						cashbackAmount > 0 &&
						pricesWithSelections.length !== 0
					}
				>
					{this.renderCashbackBlock()}
				</Conditional>
			</div>
		);
	};

	renderFootnote = () => {
		const { host, checkboxState, onCheckboxToggle } = this.props;
		return (
			<CheckoutFootnote
				onCheckboxToggle={onCheckboxToggle}
				host={host}
				checkboxState={checkboxState}
			/>
		);
	};

	renderCheckoutBookButton = () => (
		<CheckoutBookButton
			className='product-checkout-button'
			bookingStatus={this.props.bookingStatus}
			onBookNowClick={this.props.onBookNowClick}
			bookButtonLockStatus={this.props.bookButtonLockStatus}
		/>
	);

	render() {
		//e
		const { breakup } = this.props;
		const priceBreakup = getPriceBreakup(breakup);
		if (!priceBreakup) return null;
		return (
			<React.Fragment>
				<Sticky buffer={-32}>
					<div className='w-full p-2 border border-chalk rounded-lg'>
						{this.renderTopSection()}
						{this.renderEventTimeInfo()}
						{this.renderVariantInfo()}
						{this.renderSidebarBoosterInfo()}
						{this.renderPricingBlock()}
						{this.renderFootnote()}
						{this.renderCheckoutBookButton()}
					</div>
				</Sticky>
			</React.Fragment>
		);
	}
}

export default withCookies(
	withRouter(
		connect(
			mapStateToProps,
			mapDispatchToProps,
		)(BookingCardCheckout),
	),
);
