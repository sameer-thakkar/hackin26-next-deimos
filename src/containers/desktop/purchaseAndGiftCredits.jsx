/* Node Dependencies */
import React, { Component } from 'react';
import Router from 'next/router';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { DropDown, Image } from '@headout/aer';

/* Actions/Thunks */
import { changeCurrency } from 'Actions/currency';
import { fetchCreditsPurchaseRedirection } from 'Thunks/creditsPurchaseRedirection';

/* Components/Containers */
import LH2 from 'Components/core/common/localizedTags/localizedHeading2';
import HeadoutCreditsPitch from 'Components/common/headoutCreditsPitch';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import ToggleButton from 'Components/common/toggleButton';
import SlabTab from 'Components/mobile/slabTab';
import Conditional from 'Components/core/common/conditional';
import CollapsibleQuestionAnswer from 'Components/common/collapsibleQuestionAnswer';
import Header from 'Containers/desktop/headerDesktop';
import Modal from 'Components/core/common/modal';
import EmbedSVG from 'Components/core/common/embedSVG';
import LP from 'Components/core/common/localizedTags/localizedParagraph';
import { notify } from 'Components/core/common/notify';
import PageLoader from 'Components/core/common/pageLoader';

/* Utilities */
import HelmetUtilities from 'Utils/helmetUtils';
import {
	getDiscountSlabForAmount,
	getSlabsAndDenominationInformation,
	ifValidCurrencyCode,
	priceWithCurrencySymbol,
	payableCredits,
	getCurrenciesOptionsForDropdown,
	getCurrentCurrencyValue,
	getRequestParams,
} from 'Utils/purchaseAndGiftCreditsUtils';
import StateUtils from 'Utils/stateUtils';
import requestAnimFrame from 'Utils/requestAnimFrameShimLayer';
import ImageUtils from 'Utils/imageUtils';
import Analytics from 'Utils/analytics';
import LocalStore from 'Utils/localStoreUtils';
import { openChat } from 'Utils/chatUtils';

/* Constants */
import { strings } from 'Constants/strings';
import {
	HEADOUT_BUY_CREDITS,
	PRODUCT_TAG_TYPE,
	PURCHASE_AND_GIFT_CREDITS_GIFS,
	PURCHASE_AND_GIFT_CREDITS_IMAGES,
} from 'Constants/constants';

/*SVG*/
import chevronDown from 'Static/svg/desktop/chevronDown.svg';
import FeedPageSvg from 'Static/svg/feed-page.svg';
import FeedSectionHeader from 'Components/core/common/feedSectionHeader';
import CityCardList from 'Components/common/cityCardListV2';
import CategoryCardList from 'Components/common/categoryCardList';
import { List } from 'immutable';

class PurchaseAndGiftCredits extends Component {
	state = {
		isGiftCreditProduct: false,
		selectedCurrency: this.props.currencyCurrencyCode,
		clientSideRendered: false,
		selectedSlabKey: null,
		selectedSlabInfo: null,
		customAmount: '',
		customInputFocused: null,
		customInputBlurred: null,
		isCustomInputModalOpen: false,
	};

	componentDidMount() {
		const { onCurrencyChange, currencyCurrencyCode } = this.props;
		this.setState({
			clientSideRendered: true,
			isGiftCreditProduct: LocalStore.read(
				HEADOUT_BUY_CREDITS.IS_GIFT_CREDITS,
			),
		});
		Analytics.trackTempEvent({
			eventName: 'Select Page Viewed',
			['Flow Type']: 'gift-credits',
		});
		onCurrencyChange({ currencyCode: currencyCurrencyCode });
	}

	onToggleChanged = value => {
		this.setState({
			isGiftCreditProduct: value,
		});
		LocalStore.write(HEADOUT_BUY_CREDITS.IS_GIFT_CREDITS, value);
	};

	handleModalClick = () => {
		this.setState({
			isCustomInputModalOpen: false,
			selectedSlabKey: null,
		});
	};

	handleOpenModal = () => {
		this.setState({
			isCustomInputModalOpen: true,
		});
	};

	handleCurrencyChange = currency => {
		const { isGiftCreditProduct } = this.state;
		const { onCurrencyChange } = this.props;
		const currencyCode = currency.value;
		const scrollTop = window.scrollY;
		onCurrencyChange({ currencyCode });
		this.setState(
			{ selectedCurrency: currencyCode, scrollTop, isGiftCreditProduct },
			() => {
				Router.replace(
					`/buy-gift-credits?currency=${currencyCode}`,
					`/buy-gift-credits?currency=${currencyCode}`,
					{ shallow: true },
				);
			},
		);
	};

	handleSlabClick = (selectedSlabKey, selectedSlabInfo) => {
		this.setState({
			selectedSlabKey:
				selectedSlabKey === this.state.selectedSlabKey
					? null
					: selectedSlabKey,
			selectedSlabInfo:
				selectedSlabKey === this.state.selectedSlabKey
					? null
					: selectedSlabInfo,
		});
		if (selectedSlabKey === 3) {
			this.handleOpenModal();
		}
	};

	handleCustomInputChange = e => {
		const value = Number(e.target.value);
		if (value < 0) {
			notify.show('Enter Positive Values', 'error', 2000);
		}
		this.setState({
			customAmount: Number.isInteger(value) && value > 0 ? value : '',
		});
	};

	handleCustomInputFocus = () => {
		this.setState({
			customInputFocused: true,
			customInputBlurred: false,
		});
	};

	handleCustomInputBlur = () => {
		this.setState({
			customInputFocused: false,
			customInputBlurred: true,
		});
	};

	handleBannerCTA = () => {
		requestAnimFrame(() => {
			const contentElem = this.selfRef.current;
			contentElem.scrollIntoView({
				behavior: 'smooth',
				block: 'start',
			});
		});
	};

	handleEditClick = () =>
		document.getElementById('custom-amount-input').focus();

	handlePurchaseCreditsClick = isBannerCTA => {
		const {
			selectedCurrency,
			customAmount,
			isGiftCreditProduct,
			selectedSlabKey,
			selectedSlabInfo,
		} = this.state;
		const { onBuyNowClick, lang } = this.props;
		if (isBannerCTA) {
			this.handleBannerCTA();
		} else {
			if (selectedSlabKey === null) {
				notify.show('Please select an amount', 'error', 3000);
			} else if (selectedSlabKey === 3 && !customAmount) {
				notify.show('Please select an amount', 'error', 3000);
			} else {
				const { denomination } = selectedSlabInfo;
				const credits = denomination || customAmount;
				const requestParams = getRequestParams(
					selectedCurrency,
					lang,
					isGiftCreditProduct,
					credits,
				);
				onBuyNowClick({ requestParams });
			}
		}
	};

	selfRef = React.createRef();

	renderCreditsPitch = () =>
		Object.entries(
			strings.PURCHASE_AND_GIFT_CREDITS.PITCH,
		).map(([key, { HEADING, SUB_TEXT }]) => (
			<HeadoutCreditsPitch
				gifUrl={PURCHASE_AND_GIFT_CREDITS_GIFS[key]}
				infoHeading={HEADING}
				infoSubText={SUB_TEXT}
			/>
		));

	renderFAQSection = () =>
		Object.entries(
			strings.PURCHASE_AND_GIFT_CREDITS.FAQ_QUESTIONS,
		).map(([key, { QUESTION, ANSWER }]) => (
			<CollapsibleQuestionAnswer
				isDesktop={true}
				question={QUESTION}
				answer={ANSWER}
				index={key}
			/>
		));

	renderRedemptionSection = () =>
		Object.entries(
			strings.PURCHASE_AND_GIFT_CREDITS.REDEEM,
		).map(([key, { HEADING, SUB_TEXT }]) => (
			<HeadoutCreditsPitch
				gifUrl={PURCHASE_AND_GIFT_CREDITS_GIFS[key]}
				infoHeading={HEADING}
				infoSubText={SUB_TEXT}
			/>
		));

	renderCurrencyDropDown = () => {
		const { selectedCurrency } = this.state;
		const { supportedCurrencyCodes } = this.props;
		const options = getCurrenciesOptionsForDropdown(supportedCurrencyCodes);
		const selectedValue = getCurrentCurrencyValue(
			options,
			selectedCurrency,
		);
		return (
			<div className='currency-dropdown'>
				<DropDown
					value={selectedValue}
					options={options}
					height={48}
					borderColor={'#444'}
					handleChange={this.handleCurrencyChange}
					tailwind={'border-rhapsody'}
					iconSrc={chevronDown}
				/>
			</div>
		);
	};

	renderCustomInput = () => {
		const {
			selectedCurrency,
			customAmount,
			customInputFocused,
			customInputBlurred,
		} = this.state;
		const { currenciesMap } = this.props;
		const { localSymbol } = currenciesMap.get(selectedCurrency);
		return (
			<>
				<LSpan
					id='currency-text-custom-input'
					className='currency-text'
				>
					{localSymbol}
				</LSpan>
				<input
					type='number'
					id='custom-amount-input'
					className={`custom-amount-input ${
						localSymbol.length > 1 ? 'padded-input' : ''
					}`}
					min='0'
					step='1'
					pattern='^[0-9]'
					value={customAmount}
					onFocus={this.handleCustomInputFocus}
					onBlur={this.handleCustomInputBlur}
					onChange={this.handleCustomInputChange}
				/>
				<Conditional
					if={
						customAmount &&
						customInputBlurred &&
						!customInputFocused
					}
				>
					<LSpan className='editText' onClick={this.handleEditClick}>
						{strings.CMN_EDIT}
					</LSpan>
				</Conditional>
			</>
		);
	};

	renderSlabsSelection = slabWidth => {
		const {
			creditsDiscountedSlabs,
			creditsDiscountedDenominations,
			currenciesMap,
		} = this.props;
		const {
			selectedCurrency,
			isGiftCreditProduct,
			selectedSlabKey,
		} = this.state;
		const slabsAndDiscountRelation = getSlabsAndDenominationInformation({
			creditsDiscountedSlabs,
			creditsDiscountedDenominations,
			selectedCurrency,
			isGiftCreditProduct,
		});
		return slabsAndDiscountRelation.map((slabsObj, key) => {
			const {
				denomination,
				discountPercent,
				slabType,
				booster,
				discountTextColor,
				discountContainerColor,
			} = slabsObj;
			const { localSymbol, precision } = currenciesMap.get(
				selectedCurrency,
			);
			return (
				<SlabTab
					handleSlabClick={() => this.handleSlabClick(key, slabsObj)}
					isSelected={key === selectedSlabKey}
					slabWidth={slabWidth}
					denomination={denomination}
					discountPercent={discountPercent}
					slabType={slabType}
					booster={booster}
					currencySymbol={localSymbol}
					discountTextColor={discountTextColor}
					discountContainerColor={discountContainerColor}
					currencyPrecision={precision}
				/>
			);
		});
	};

	renderFooterCTA = (slabWidth, isBannerCTA = false, amountPayable) => {
		return (
			<div
				className='footer-cta-container'
				style={{ width: slabWidth }}
				onClick={() => this.handlePurchaseCreditsClick(isBannerCTA)}
			>
				<LSpan className='cta-text'>
					{this.state.selectedSlabKey !== null
						? `${
								strings.PURCHASE_AND_GIFT_CREDITS.CTA_TEXT
									.BUY_NOW
						  }  ${
								amountPayable && !amountPayable.includes('NaN')
									? `| ${amountPayable}`
									: ''
						  }`
						: strings.PURCHASE_AND_GIFT_CREDITS.CTA_TEXT
								.GET_CREDITS}
				</LSpan>
			</div>
		);
	};

	render() {
		const {
			isGiftCreditProduct,
			clientSideRendered,
			customAmount,
			selectedCurrency,
			selectedSlabKey,
			isCustomInputModalOpen,
			selectedSlabInfo,
		} = this.state;
		const {
			creditsDiscountedSlabs,
			creditsDiscountedDenominations,
			currenciesMap,
			creditsPurchaseRedirectionStatus,
			categoryIds,
		} = this.props;
		const { localSymbol, precision } = currenciesMap.get(selectedCurrency);
		const slabsAndDiscountRelation = getSlabsAndDenominationInformation({
			creditsDiscountedSlabs,
			creditsDiscountedDenominations,
			selectedCurrency,
			isGiftCreditProduct,
		});
		let slabWidth = null;
		let toggleButtonWidth = null;
		if (clientSideRendered) {
			const widthContainer = document.getElementById(
				'purchase-and-gift-credits-container',
			).offsetWidth;
			slabWidth = `${(widthContainer - 72) / 4}px`;
			toggleButtonWidth = `${(widthContainer - 72) / 8}px`;
		}
		const { denomination } =
			selectedSlabInfo !== null ? selectedSlabInfo : {};
		const amountValue =
			customAmount && selectedSlabKey === 3
				? Number(customAmount)
				: selectedSlabKey !== null
				? denomination
				: null;
		const slabDiscountPercentForCustomAmount = getDiscountSlabForAmount(
			amountValue,
			slabsAndDiscountRelation,
		);
		if (creditsPurchaseRedirectionStatus) {
			window.scrollTo(0, 0);
			return <PageLoader />;
		}

		const amountPayable =
			selectedSlabKey !== null
				? priceWithCurrencySymbol(
						localSymbol,
						payableCredits(
							slabDiscountPercentForCustomAmount,
							amountValue,
							precision,
						),
				  )
				: null;

		const amountGained =
			customAmount && selectedSlabKey === 3
				? priceWithCurrencySymbol(localSymbol, customAmount)
				: null;

		const showInputSubText = customAmount && customAmount >= 10;
		return (
			<>
				<Header />
				<HelmetUtilities {...this.props.helmetFunctions} />
				<div className='purchase-credits-banner-section-wrapper'>
					<Image
						src={ImageUtils.getImgixUrl({
							url: PURCHASE_AND_GIFT_CREDITS_IMAGES.BUY_CREDITS,
						})}
					/>
					<div className='banner-content'>
						<div className='content-wrapper'>
							<div className='heading-container'>
								<LSpan className='heading-text'>
									{
										strings.PURCHASE_AND_GIFT_CREDITS.BANNER
											.HEADING
									}
								</LSpan>
							</div>
							<div className='sub-heading-container'>
								<LP className='heading-sub-text'>
									{
										strings.PURCHASE_AND_GIFT_CREDITS.BANNER
											.SUB_TEXT
									}
								</LP>
							</div>
							<Conditional if={clientSideRendered && slabWidth}>
								<div className='cta-footer-button'>
									{this.renderFooterCTA(
										slabWidth,
										true,
										amountPayable,
									)}
								</div>
							</Conditional>
						</div>

						<div className='ghost-view' />
					</div>
				</div>
				<div className='purchase-credits-heading-and-chat-section'>
					<div className='heading-content'>
						<div className='header-text'>
							<LP className='heading'>
								{strings.PURCHASE_AND_GIFT_CREDITS.HEADING}
							</LP>
						</div>
						<div className='chat-section'>
							<div
								className='chat-content'
								onClick={() => openChat()}
								style={{ width: toggleButtonWidth }}
							>
								<LSpan className='button-text'>
									{
										strings.PURCHASE_AND_GIFT_CREDITS
											.CHAT_SECTION.HEADING
									}
								</LSpan>
							</div>
							<div className='chat-sub-section'>
								<LSpan className='sub-heading'>
									{
										strings.PURCHASE_AND_GIFT_CREDITS
											.CHAT_SECTION.SUB_TEXT
									}
								</LSpan>
							</div>
						</div>
					</div>
				</div>
				<div
					className='purchase-and-gift-credits-container'
					id='purchase-and-gift-credits-container'
				>
					<div className='pitchElements' ref={this.selfRef}>
						{this.renderCreditsPitch()}
					</div>

					<div className='is-gift-credits-toggle-container'>
						<div className='is-gift-credit-toggle'>
							<LSpan className='is-gift-credits-text'>
								{
									strings.PURCHASE_AND_GIFT_CREDITS
										.IS_GIFT_CREDITS
								}
							</LSpan>
						</div>
						<ToggleButton
							slabWidth={toggleButtonWidth}
							id={'gift-credits-checkbox'}
							onToggleChanged={this.onToggleChanged}
							isYesSelected={isGiftCreditProduct}
						/>
					</div>
					<Conditional if={clientSideRendered && toggleButtonWidth}>
						<div className='currency-selector-container'>
							<LH2 className='heading-text'>
								{
									strings.PURCHASE_AND_GIFT_CREDITS
										.SELECT_CURRENCY
								}
							</LH2>
							<div
								className='currency-dropdown-container'
								style={{ width: toggleButtonWidth }}
							>
								{this.renderCurrencyDropDown()}
							</div>
							<div className='slabs-selection-container'>
								{this.renderSlabsSelection(slabWidth)}
							</div>
							<div className='cta-footer-button'>
								{this.renderFooterCTA(
									slabWidth,
									false,
									amountPayable,
								)}
							</div>
						</div>
					</Conditional>

					<div
						className='custom-input-modal-wrapper'
						onClick={this.handleModalClick}
					>
						<Modal open={isCustomInputModalOpen}>
							<div className='custom-input-modal-container'>
								<div
									className='close-button'
									onClick={this.handleModalClick}
								>
									<EmbedSVG
										path={FeedPageSvg}
										symbolID={'cancel-icon'}
									/>
								</div>
								<div className='custom-amount-section'>
									<LSpan className='heading-text'>
										{
											strings.PURCHASE_AND_GIFT_CREDITS
												.SLAB_TABS.SELECT_AMOUNT_MODAL
										}
									</LSpan>
									<LSpan className='custom-amount-heading'>
										{
											strings.PURCHASE_AND_GIFT_CREDITS
												.CUSTOM_AMOUNT_SECTION[
												isGiftCreditProduct
													? PRODUCT_TAG_TYPE.GIFT_CREDIT
													: PRODUCT_TAG_TYPE.SELF_CREDIT
											].HEADING
										}
									</LSpan>
									<LSpan className='custom-amount-sub-text'>
										{
											strings.PURCHASE_AND_GIFT_CREDITS
												.CUSTOM_AMOUNT_SECTION[
												isGiftCreditProduct
													? PRODUCT_TAG_TYPE.GIFT_CREDIT
													: PRODUCT_TAG_TYPE.SELF_CREDIT
											].SUB_TEXT
										}
									</LSpan>
									<div className='custom-input-container'>
										{this.renderCustomInput()}
									</div>
									<Conditional if={showInputSubText}>
										<LSpan className='custom-amount-credits-info'>
											{isGiftCreditProduct
												? strings
														.PURCHASE_AND_GIFT_CREDITS
														.CUSTOM_AMOUNT_SECTION
														.CREDITS_GAINED_TEXT
														.GIFT_CREDIT
												: strings
														.PURCHASE_AND_GIFT_CREDITS
														.CUSTOM_AMOUNT_SECTION
														.CREDITS_GAINED_TEXT
														.SELF_CREDIT}
											<span className='amount-bold'>
												&nbsp;
												{amountPayable}
												&nbsp;
											</span>
											{
												strings
													.PURCHASE_AND_GIFT_CREDITS
													.CUSTOM_AMOUNT_SECTION
													.CREDITS_GAINED_TEXT.TO_GET
											}
											<span className='amount-bold'>
												&nbsp;
												{amountGained}
											</span>
											{strings.formatString(
												strings
													.PURCHASE_AND_GIFT_CREDITS
													.CUSTOM_AMOUNT_SECTION
													.CREDITS_GAINED_TEXT
													.DISCOUNT_PERCENT,
												slabDiscountPercentForCustomAmount,
											)}
										</LSpan>
									</Conditional>
									<div className='cta-footer-modal-button'>
										{this.renderFooterCTA(
											null,
											false,
											amountPayable,
										)}
									</div>
								</div>
							</div>
						</Modal>
					</div>
					<div className='redemption-section'>
						<LH2 className='redemption-heading-text'>
							{strings.PURCHASE_AND_GIFT_CREDITS.TOP_CITIES}
						</LH2>
						<CityCardList renderImagesInServer={true} />
					</div>

					<div className='redemption-section'>
						<LH2 className='redemption-heading-text'>
							{strings.PURCHASE_AND_GIFT_CREDITS.TOP_EXPERIENCES}
						</LH2>
						<CategoryCardList
							categoryIds={categoryIds}
							limit={16}
							className='category-card-list'
							categoryClickTarget='_blank'
						/>
					</div>

					<div className='faq-section'>
						<LH2 className='faq-heading-text'>
							{strings.PURCHASE_AND_GIFT_CREDITS.FAQ}
						</LH2>
						<div className='faq-questions-section'>
							{this.renderFAQSection()}
						</div>
					</div>
				</div>
			</>
		);
	}
}

PurchaseAndGiftCredits.propTypes = {
	creditsDiscountedSlabs: PropTypes.object,
	creditsDiscountedDenominations: PropTypes.object,
	supportedCurrencyCodes: PropTypes.array,
	currenciesMap: PropTypes.object,
	onCurrencyChange: PropTypes.func.isRequired,
	currencyCurrencyCode: PropTypes.string,
	lang: PropTypes.string,
	creditsPurchaseRedirectionStatus: PropTypes.bool,
	categoryIds: PropTypes.instanceOf(List).isRequired,
};

const mapStateToProps = state => ({
	creditsDiscountedSlabs: StateUtils.getCreditsDiscountedSlabs(state),
	creditsDiscountedDenominations: StateUtils.getCreditsDiscountedDenominations(
		state,
	),
	creditsPurchaseRedirectionStatus: StateUtils.getCreditsPurchaseRedirectionStatus(
		state,
	),
	supportedCurrencyCodes: StateUtils.getSupportedCurrencyForPurchaseCredit(
		state,
	),
	currenciesMap: StateUtils.getCurrenciesMap(state),
	currencyCurrencyCode: ifValidCurrencyCode(
		StateUtils.getCurrentCurrency(state),
		StateUtils.getSupportedCurrencyForPurchaseCredit(state),
	)
		? StateUtils.getCurrentCurrency(state)
		: 'USD',
	categoryIds: StateUtils.getAllCategoryIds(state),
});

const mapDispatchToProps = {
	onCurrencyChange: changeCurrency,
	onBuyNowClick: fetchCreditsPurchaseRedirection,
};

export default connect(
	mapStateToProps,
	mapDispatchToProps,
)(PurchaseAndGiftCredits);
