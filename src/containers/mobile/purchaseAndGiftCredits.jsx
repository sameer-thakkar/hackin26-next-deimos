/* Node Dependencies */
import React, { Component } from 'react';
import Router, { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';

/* Actions/Thunks */
import { changeCurrency } from 'Actions/currency';
import { fetchCreditsPurchaseRedirection } from 'Thunks/creditsPurchaseRedirection';

/* Components/Containers */
import LH2 from 'Components/core/common/localizedTags/localizedHeading2';
import HeadoutCreditsPitch from 'Components/common/headoutCreditsPitch';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import ToggleButton from 'Components/common/toggleButton';
import SlabTab from 'Components/mobile/slabTab';
import EmbedSVG from 'Components/core/common/embedSVG';
import Conditional from 'Components/core/common/conditional';
import CollapsibleQuestionAnswer from 'Components/common/collapsibleQuestionAnswer';
import LP from 'Components/core/common/localizedTags/localizedParagraph';
import Logo from 'Containers/common/logo';
import { notify } from 'Components/core/common/notify';
import PageLoader from 'Components/core/common/pageLoader';
import { Image } from '@headout/aer';

/* Utilities */
import chevronDown from 'Static/svg/product-page.svg';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	getDiscountSlabForAmount,
	getSlabsAndDenominationInformation,
	ifValidCurrencyCode,
	priceWithCurrencySymbol,
	payableCredits,
	getRequestParams,
} from 'Utils/purchaseAndGiftCreditsUtils';
import StateUtils from 'Utils/stateUtils';
import { constructCityURL } from 'Utils/urlUtils';
import ImageUtils from 'Utils/imageUtils';
import LocalStore from 'Utils/localStoreUtils';
import Analytics from 'Utils/analytics';
import requestAnimFrame from 'Utils/requestAnimFrameShimLayer';

/* Constants */
import { strings } from 'Constants/strings';
import {
	HEADOUT_BUY_CREDITS,
	PRODUCT_TAG_TYPE,
	PURCHASE_AND_GIFT_CREDITS_GIFS,
	PURCHASE_AND_GIFT_CREDITS_IMAGES,
} from 'Constants/constants';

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
		isSplashScreen: true,
	};

	componentDidMount() {
		const { onCurrencyChange, currencyCurrencyCode } = this.props;
		this.setState({
			clientSideRendered: true,
		});
		Analytics.trackTempEvent({
			eventName: 'Select Page Viewed',
			['Flow Type']: 'gift-credits',
		});
		document.querySelector('.footer-wrapper').style.display = 'none';
		onCurrencyChange({ currencyCode: currencyCurrencyCode });
		if (
			LocalStore.read(HEADOUT_BUY_CREDITS.LOCAL_SPLASH_SCREEN_KEY) ===
			true
		) {
			this.setState(
				{
					isSplashScreen: false,
				},
				() => {
					document.querySelector('.footer-wrapper').style.display =
						'block';
					this.refMainWrapper.current.classList.remove(
						'fixed-height-overflow',
					);
					this.refSplashScreen.current.classList.add(
						'is-not-visible',
					);
					const scrollTop = LocalStore.read(
						HEADOUT_BUY_CREDITS.LOCAL_SCROLL_DEPTH,
					);
					if (scrollTop) window.scrollTo(0, Number(scrollTop));
					LocalStore.write(
						HEADOUT_BUY_CREDITS.LOCAL_SPLASH_SCREEN_KEY,
						false,
					);
					LocalStore.write(
						HEADOUT_BUY_CREDITS.LOCAL_SCROLL_DEPTH,
						null,
					);
				},
			);
		}
	}

	onToggleChanged = value => {
		this.setState({
			isGiftCreditProduct: value,
		});
	};

	handleSplashScreenClick = () => {
		this.setState(
			{
				isSplashScreen: false,
			},
			() => {
				requestAnimFrame(() => {
					const contentElem = this.refContentScreen.current;
					contentElem.scrollIntoView({
						behavior: 'smooth',
						block: 'start',
					});
				});
				document.querySelector('.footer-wrapper').style.display =
					'block';
				this.refMainWrapper.current.classList.remove(
					'fixed-height-overflow',
				);
				setTimeout(
					() =>
						this.refSplashScreen.current.classList.add(
							'is-not-visible',
						),
					700,
				);
			},
		);
	};

	handleCurrencyChange = e => {
		const { onCurrencyChange } = this.props;
		const currencyCode = e.target.value;
		const scrollTop = window.scrollY;
		onCurrencyChange({ currencyCode });
		LocalStore.write(HEADOUT_BUY_CREDITS.LOCAL_SPLASH_SCREEN_KEY, true);
		LocalStore.write(HEADOUT_BUY_CREDITS.LOCAL_SCROLL_DEPTH, scrollTop);
		this.setState({ selectedCurrency: currencyCode, scrollTop });
		Router.push(
			`/buy-gift-credits?currency=${currencyCode}`,
			`/buy-gift-credits?currency=${currencyCode}`,
			{ shallow: true },
		);
	};

	handleSlabClick = (selectedSlabKey, selectedSlabInfo) => {
		this.setState({
			selectedSlabKey,
			selectedSlabInfo,
		});
	};

	handleCustomInputChange = e => {
		// const value = Number(e.target.value);
		// if (value < 0) {
		// 	notify.show('Enter Positive Values', 'error', 2000);
		// }
		// this.setState({
		// 	customAmount: Number.isInteger(value) && value > 0 ? value : '',
		// });
		const value = e.target.value;
		this.setState({
			customAmount: value,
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

	handleEditClick = () =>
		document.getElementById('custom-amount-input').focus();

	handlePurchaseCreditsClick = () => {
		const {
			selectedCurrency,
			customAmount,
			isGiftCreditProduct,
			selectedSlabKey,
			selectedSlabInfo,
			isSplashScreen,
		} = this.state;
		const { onBuyNowClick, lang } = this.props;
		if (selectedSlabKey === null) {
			if (isSplashScreen === true) {
				this.handleSplashScreenClick();
			} else {
				notify.show('Please select an amount', 'error', 3000);
			}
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
	};

	refSplashScreen = React.createRef();
	refContentScreen = React.createRef();
	refMainWrapper = React.createRef();

	renderSplashScreen = () => (
		<div
			className={`purchase-credits-banner-section-wrapper ${
				this.state.isSplashScreen ? '' : ''
			}`}
			ref={this.refSplashScreen}
			onClick={this.handleSplashScreenClick}
		>
			<Image
				src={ImageUtils.getImgixUrl({
					url: PURCHASE_AND_GIFT_CREDITS_IMAGES.BUY_CREDITS,
				})}
			/>
			<div className='banner-content'>
				<div className='content-wrapper'>
					<div className='heading-container'>
						<LSpan className='heading-text'>
							{strings.PURCHASE_AND_GIFT_CREDITS.BANNER.HEADING}
						</LSpan>
					</div>
					<div className='sub-heading-container'>
						<LP className='heading-sub-text'>
							{strings.PURCHASE_AND_GIFT_CREDITS.BANNER.SUB_TEXT}
						</LP>
					</div>
				</div>
			</div>
		</div>
	);

	renderLogo = () => (
		<div
			className={`mobile-header ${
				this.state.isSplashScreen ? 'white-washed-header' : ''
			}`}
		>
			<div className='left confirmation-header'>
				<Logo
					clickUrl={constructCityURL(this.props.currentCityCode)}
					forceFullyWhitewash={this.state.isSplashScreen}
				/>
			</div>
		</div>
	);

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
				question={QUESTION}
				answer={ANSWER}
				index={key}
			/>
		));

	renderRedemptionSection = slabWidth =>
		Object.entries(
			strings.PURCHASE_AND_GIFT_CREDITS.REDEEM,
		).map(([key, { HEADING, SUB_TEXT }]) => (
			<HeadoutCreditsPitch
				gifUrl={PURCHASE_AND_GIFT_CREDITS_GIFS[key]}
				infoHeading={HEADING}
				infoSubText={SUB_TEXT}
				slabWidth={slabWidth}
				isMobile={true}
			/>
		));

	renderCurrencyDropDown = () => {
		const { selectedCurrency } = this.state;
		const { supportedCurrencyCodes } = this.props;
		return (
			<div className='currency-dropdown'>
				<select
					value={selectedCurrency}
					onChange={this.handleCurrencyChange}
				>
					{supportedCurrencyCodes.map(code => {
						return <option value={code}>{code}</option>;
					})}
				</select>
				<EmbedSVG
					className='down-arrow-svg'
					path={chevronDown}
					symbolID='chevron-down'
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

	renderFooterCTA = amountPayable => (
		<div
			className='footer-cta-container'
			onClick={this.handlePurchaseCreditsClick}
		>
			<LSpan className='cta-text'>
				{this.state.selectedSlabKey !== null
					? `${strings.PURCHASE_AND_GIFT_CREDITS.CTA_TEXT.BUY_NOW}  ${
							amountPayable && !amountPayable.includes('NaN')
								? `| ${amountPayable}`
								: ''
					  }`
					: strings.PURCHASE_AND_GIFT_CREDITS.CTA_TEXT.GET_CREDITS}
			</LSpan>
		</div>
	);

	render() {
		const {
			isGiftCreditProduct,
			clientSideRendered,
			selectedSlabKey,
			customAmount,
			selectedCurrency,
			isSplashScreen,
			selectedSlabInfo,
		} = this.state;
		const {
			creditsDiscountedSlabs,
			creditsDiscountedDenominations,
			currenciesMap,
			creditsPurchaseRedirectionStatus,
		} = this.props;
		const { localSymbol, precision } = currenciesMap.get(selectedCurrency);
		const slabsAndDiscountRelation = getSlabsAndDenominationInformation({
			creditsDiscountedSlabs,
			creditsDiscountedDenominations,
			selectedCurrency,
			isGiftCreditProduct,
		});
		let slabWidth = null;
		let redemptionSectionWidth = null;
		if (clientSideRendered) {
			slabWidth = `${(window.innerWidth - 48) / 2}px`;
			redemptionSectionWidth = `${(window.innerWidth / 2) * 3}px`;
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

		return (
			<div
				className={`purchase-and-gift-credits-main-container fixed-height-overflow`}
				ref={this.refMainWrapper}
			>
				{this.renderLogo()}
				<HelmetUtilities {...this.props.helmetFunctions} />
				{this.renderSplashScreen()}
				<div
					className={`purchase-and-gift-credits-container ${
						!isSplashScreen ? '' : ''
					}`}
					ref={this.refContentScreen}
				>
					<LH2 className='why-credits-heading-text'>
						{strings.PURCHASE_AND_GIFT_CREDITS.HEADING}
					</LH2>

					<div className='pitchElements'>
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
							slabWidth={slabWidth}
							id={'gift-credits-checkbox'}
							onToggleChanged={this.onToggleChanged}
							isYesSelected={isGiftCreditProduct}
						/>
					</div>
					<Conditional if={clientSideRendered}>
						<div className='currency-selector-container'>
							<LH2 className='heading-text'>
								{
									strings.PURCHASE_AND_GIFT_CREDITS
										.SELECT_CURRENCY
								}
							</LH2>
							<div
								className='currency-dropdown-container'
								style={{ width: slabWidth }}
							>
								{this.renderCurrencyDropDown()}
							</div>
							<div className='slabs-selection-container'>
								{this.renderSlabsSelection(slabWidth)}
							</div>
							<Conditional if={selectedSlabKey === 3}>
								<div className='custom-amount-section'>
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
									<Conditional if={customAmount}>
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
								</div>
							</Conditional>
						</div>
					</Conditional>

					<div className='redemption-section'>
						<LH2 className='redemption-heading-text'>
							{strings.PURCHASE_AND_GIFT_CREDITS.HOW_TO_REDEEM}
						</LH2>
						<div className='overflow-redemption-section'>
							<div
								className='redemption-section-elements'
								style={{ width: redemptionSectionWidth }}
							>
								{this.renderRedemptionSection()}
							</div>
						</div>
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

				<div className='cta-footer-button'>
					{this.renderFooterCTA(amountPayable)}
				</div>
			</div>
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
	currentCityCode: PropTypes.string,
	lang: PropTypes.string,
	creditsPurchaseRedirectionStatus: PropTypes.bool,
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
	currentCityCode: StateUtils.getCurrentCityCode(state),
});

const mapDispatchToProps = {
	onCurrencyChange: changeCurrency,
	onBuyNowClick: fetchCreditsPurchaseRedirection,
};

export default withRouter(
	connect(mapStateToProps, mapDispatchToProps)(PurchaseAndGiftCredits),
);
