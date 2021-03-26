/* Node modules */
import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import { connect } from 'react-redux';

/* Components/Containers */
import {
	Container,
	ContainerItem,
	Image,
	TextBlock as Text,
} from '@headout/aer';
import {
	BookingCardCheckout as BookingCardCheckoutBase,
	mapDispatchToProps,
	mapStateToProps,
} from 'Containers/common/bookingCardCheckout';
import CheckoutBookButton from 'Components/desktop/checkoutBookButton';
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import CheckoutFootnote from 'Components/common/checkoutFootnote';
import LP from 'Components/common/localizedTags/localizedParagraph';
import CancellationInsuranceSection from 'Components/common/cancellationInsuranceSection';
import Sticky from 'Components/common/sticky';
import {
	getCurrency,
	getExtraChargesList,
	getPriceBreakup,
} from 'Utils/breakupUtils';
import { getAddressAsString } from 'Utils/productUtils';
import LoginWrapper from 'Components/common/loginWrapper';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

/* Constants */
import { strings } from 'Constants/strings';
import { BOOKING_FLOW_STAGE, BOOKING_FLOW_TYPE } from 'Constants/constants';

/* Utilities */
import {
	getPricesWithSelections as getPricesWithSelectionsfromSeatmapUtils,
	getTicketDescription as getTicketDescriptionfromSeatmapUtils,
} from 'Utils/seatmapUtils';
import { formatPrice } from 'Utils/gen';
import {
	getPriceProfile,
	getPricesWithSelections as getPricesWithSelectionsfromBookingUtils,
	getScheduleInfo,
	getSlotDescription,
	getTicketDescription as getTicketDescriptionfromBookingUtils,
} from 'Utils/bookingUtils';
import { getImgixUrl } from 'Utils/imageUtils';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';
import {
	showBoosterOnBookingSummary,
	showCashbackOnBookingSummary,
	showDateTimeOnBookingSummary,
	showPaxInfoOnBookingSummary,
	showVariantInfoOnBookingSummary,
} from 'Utils/checkoutScreenUtils';
import { isNormalUser } from 'Utils/userUtils';
import {
	getBookingFlowRoute,
	getBookingFlowUrl,
	getFlowType,
} from 'Utils/bookingFlowUtils';

/* Assets */
import {
	CalendarSvg,
	HelpBlackSvg,
	StarSvg,
	TicketSvg,
	TickSvg,
} from 'Assets/svg/desktop/checkoutPage';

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
		cookies: PropTypes.object.isRequired,
		host: PropTypes.string.isRequired,
		checkboxState: PropTypes.bool.isRequired,
		onCheckboxToggle: PropTypes.func.isRequired,
		isSingleVariantDiscountedFuture: PropTypes.bool,
		bookButtonText: PropTypes.string,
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
				<HelpBlackSvg className='cursor-pointer w-2 h-2 mb-.25' />
			</ContainerItem>
		</Container>
	);

	getTicketDescription = () =>
		getTicketDescriptionfromSeatmapUtils(
			this.props.booking,
			this.props.pricing,
		);

	getBookingCardInfo = () => {
		const { product, booking, pricing } = this.props;

		const { name, averageRating: avgRating } = product;
		const address = getAddressAsString(product);
		const slotDesc = getSlotDescription(booking, pricing, product);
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

	renderTopSection = () => {
		const { isSelfCreditProduct, isGiftCreditProduct } = this.props;
		const { name, imageUrl } = this.getBookingCardInfo();
		if (isGiftCreditProduct || isSelfCreditProduct) {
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
							tailwind='rounded '
						/>
					</ContainerItem>
				</Container>
			);
		}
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
						src={getImgixUrl({
							url: imageUrl,
							width: 100,
							quality: 25,
						})}
						style={{ maxHeight: 54, width: '100%' }}
						fit='cover'
						tailwind='rounded border border-daddy-grey'
					/>
				</ContainerItem>
			</Container>
		);
	};

	renderEventTimeInfo = () => {
		const { slotDesc } = this.getBookingCardInfo();
		const {
			product: { id },
			router: {
				query: { lang },
			},
			productTags,
			booking: { instantCheckout },
		} = this.props;
		let stage;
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

		const dateEditRoute = getBookingFlowRoute({ stage });
		const dateEditURL = getBookingFlowUrl({ id, stage });

		return (
			<Conditional
				if={
					showDateTimeOnBookingSummary(productTags) &&
					!instantCheckout
				}
			>
				<Container tailwind='mt-2'>
					<ContainerItem style={{ minWidth: 24 }}>
						<CalendarSvg className='w-2 h-2 mt-.25' />
					</ContainerItem>
					<ContainerItem>
						<Text size='2' family='content'>
							{slotDesc}
						</Text>
						<Link
							prefetch={false}
							as={dateEditURL}
							href={dateEditRoute}
						>
							<a className={'ml-2 text-teal'}>
								{strings.CMN_EDIT}
							</a>
						</Link>
					</ContainerItem>
				</Container>
			</Conditional>
		);
	};

	renderVariantInfo = () => {
		const { ticketDesc } = this.getBookingCardInfo();

		if (!ticketDesc || ticketDesc.length < 1) return null;

		const {
			product: { id },
			router: {
				query: { lang },
			},
			selectedDate,
			selectedTime,
			productTags,
			isSingleVariantDiscountedFuture,
			booking: { instantCheckout },
		} = this.props;

		let stage;
		switch (this.flowType) {
			case BOOKING_FLOW_TYPE.SEATMAP:
				stage = BOOKING_FLOW_STAGE.SEATMAP_VARIANT;
				break;
			case BOOKING_FLOW_TYPE.SVG:
				stage = BOOKING_FLOW_STAGE.SVG_VARIANT;
				break;
			default:
				stage = BOOKING_FLOW_STAGE.SELECT;
		}

		const lastStageRoute = getBookingFlowRoute({
			lang,
			stage,
			date: selectedDate,
			time: selectedTime,
		});
		const lastStageUrl = getBookingFlowUrl({
			id,
			lang,
			stage,
			date: selectedDate,
			time: selectedTime,
		});
		return (
			<Conditional if={showVariantInfoOnBookingSummary(productTags)}>
				<Container tailwind='mt-2'>
					<ContainerItem style={{ minWidth: 24 }}>
						<TicketSvg className='w-2 h-2' />
					</ContainerItem>
					<ContainerItem>
						<Text size='2' family='content'>
							{ticketDesc}
						</Text>
						<Conditional
							if={
								!isSingleVariantDiscountedFuture &&
								!instantCheckout
							}
						>
							<Link
								prefetch={false}
								as={lastStageUrl}
								href={lastStageRoute}
							>
								<a className={'ml-2 text-teal'}>
									{strings.CMN_EDIT}
								</a>
							</Link>
						</Conditional>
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

	renderCancellationInfo = () => {
		const { product } = this.props;
		const { hasFreeCancellation } = product;
		return (
			<Conditional if={hasFreeCancellation}>
				<Container tailwind='mt-3' align='center' family='ui'>
					<ContainerItem>
						<TickSvg className='w-2 h-2' />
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
			const { name, value } = item;
			let itemName = name;
			let tooltip = null;
			const valueAsString = formatPrice(value, currency);
			if (name === 'Fees') {
				itemName = strings.EXTRA_CHARGES.SERVICE_FEE.TEXT;
				tooltip = (
					<ContainerItem key={itemName}>
						<BreakupItemTooltip
							tooltipHTML={
								<LP>
									{
										strings.EXTRA_CHARGES.SERVICE_FEE
											.TOOLTIP_TEXT
									}
								</LP>
							}
							disableToolTipIcon={false}
							triggerCondition='click'
							position='br'
							tooltipType='service fee'
						>
							{this.helpIcon}
						</BreakupItemTooltip>
					</ContainerItem>
				);
			}
			return (
				<Container
					key={itemName}
					tailwind='mt-3'
					align='center'
					justify='between'
				>
					<ContainerItem>
						<Text size='2' family='ui'>
							{itemName}
						</Text>
						{tooltip}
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
		const { reviewCount } = this.getBookingCardInfo();
		return (
			<Conditional
				if={
					reviewCount &&
					showBoosterOnBookingSummary(this.props.productTags)
				}
			>
				<hr className='border-chalk mt-3' />
				{this.renderRatingInfo()}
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
						src={getImgixUrl({
							url:
								'https://cdn-s3.headout.com/assets/gif/money.gif',
						})}
						width={3}
						height={3}
					/>
				</ContainerItem>
				<BreakupItemTooltip
					tooltipHTML={loginPromptSection}
					disableToolTipIcon={false}
					triggerCondition='click'
					tooltipType='cashback'
				>
					<Container>
						<ContainerItem tailwind='ml-1'>
							<Text size='1' family='ui' className='underline'>
								{user
									? strings.formatString(
											strings.CP_BREAKUP_SECTION_TYPES
												.CASHBACK.LOGGED_IN,
											cashbackAsString,
									  )
									: strings.formatString(
											strings.CP_BREAKUP_SECTION_TYPES
												.CASHBACK.GUEST,
											cashbackAsString,
									  )}
							</Text>
						</ContainerItem>
						<ContainerItem>{this.helpIcon}</ContainerItem>
					</Container>
				</BreakupItemTooltip>
			</Container>
		);
	};

	renderPricePerUserSelection = () => {
		const { breakup } = this.props;
		const currency = getCurrency(breakup);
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

	renderPricingBlock = () => {
		const {
			host,
			breakup,
			showCashbackInfo,
			cookies,
			productTags,
			isSelfCreditProduct,
			isGiftCreditProduct,
		} = this.props;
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
			cashbackAsString,
			creditAndPurchaseDiscount,
		} = this.getBreakupInfo();

		const { pricesWithSelections } = this.getBookingCardInfo();
		const extraChargesList = getExtraChargesList(breakup);
		const showTwoSeparators =
			extraChargesList.length > 0 ||
			breakup.get('usingCoupon') ||
			walletCreditsUsed > 0 ||
			inventoryDiscount >= 0;
		const discountLabel = isNonHeadoutWhitelabel({ host })
			? strings.CP_BREAKUP_SECTION_TYPES.DISCOUNT
			: strings.CMN_HEADOUT_DISCOUNT;

		return (
			<div>
				<hr className='border-chalk mt-3' />

				{showPaxInfoOnBookingSummary(productTags) &&
					this.renderPricePerUserSelection()}

				<Conditional if={isSelfCreditProduct || isGiftCreditProduct}>
					{this.renderPricingInfo({
						label: isSelfCreditProduct
							? strings.CMN_HEADOUT_CREDITS
							: strings.CMN_HEADOUT_GIFT_CREDITS,
						price: `${cashbackAsString}`,
						textColor: 'davy-grey',
						textMargin: 2,
					})}
				</Conditional>

				<Conditional if={isSelfCreditProduct || isGiftCreditProduct}>
					{this.renderPricingInfo({
						label: strings.CMN_HEADOUT_DISCOUNT,
						price: `- ${creditAndPurchaseDiscount}`,
						textColor: 'tea-green',
						textMargin: 2,
					})}
				</Conditional>

				<Conditional if={inventoryDiscount > 0}>
					{this.renderPricingInfo({
						label: discountLabel,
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
								tooltipType='billable currency'
							>
								{this.helpIcon}
							</BreakupItemTooltip>
						</ContainerItem>
					</Container>
				</Conditional>

				<Conditional if={pricesWithSelections.length === 0}>
					<Text size='2' color='rhapsody' tailwind='mt-3'>
						<LSpan>{strings.CP_VALIDATION_TEXT.SINGULAR}</LSpan>
					</Text>
				</Conditional>

				<Conditional
					if={
						showCashbackOnBookingSummary(productTags) &&
						isNormalUser(cookies) &&
						showCashbackInfo &&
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
		const {
			host,
			checkboxState,
			onCheckboxToggle,
			productTags,
			isGiftCreditProduct,
			isSelfCreditProduct,
			bookButtonText,
		} = this.props;
		return (
			<>
				<CheckoutFootnote
					onCheckboxToggle={onCheckboxToggle}
					host={host}
					checkboxState={checkboxState}
					productTags={productTags}
					isGiftCreditProduct={isGiftCreditProduct}
					isSelfCreditProduct={isSelfCreditProduct}
					bookButtonText={bookButtonText}
				/>
			</>
		);
	};

	renderCheckoutBookButton = () => (
		<CheckoutBookButton
			className='product-checkout-button'
			bookingStatus={this.props.bookingStatus}
			onBookNowClick={this.props.onBookNowClick}
			bookButtonLockStatus={this.props.bookButtonLockStatus}
			bookButtonText={this.props.bookButtonText}
		/>
	);

	render() {
		const { breakup } = this.props;
		const priceBreakup = getPriceBreakup(breakup);
		if (!priceBreakup) return null;
		return (
			<>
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
			</>
		);
	}
}

export default withCookies(
	withRouter(
		connect(mapStateToProps, mapDispatchToProps)(BookingCardCheckout),
	),
);
