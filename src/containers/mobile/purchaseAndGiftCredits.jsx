/* Node Dependencies */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';

/* Components/Containers */
import LH2 from 'Components/core/common/localizedTags/localizedHeading2';
import HeadoutCreditsPitch from 'Components/common/headoutCreditsPitch';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import ToggleButton from 'Components/common/toggleButton';
import SlabTab from 'Components/mobile/slabTab';
import EmbedSVG from 'Components/core/common/embedSVG';
import Conditional from 'Components/core/common/conditional';
import CollapsibleQuestionAnswer from 'Components/common/collapsibleQuestionAnswer';

/* Utilities */
import chevronDown from 'Static/svg/product-page.svg';
import HelmetUtilities from 'Utils/helmetUtils';
import { getSlabsAndDenominationInformation } from 'Utils/purchaseAndGiftCreditsUtils';
import StateUtils from 'Utils/stateUtils';

/* Constants */
import { strings } from 'Constants/strings';
import { PURCHASE_AND_GIFT_CREDITS_GIFS } from 'Constants/constants';

class PurchaseAndGiftCredits extends Component {
	state = {
		isGiftCreditProduct: false,
		selectedCurrency: 'USD',
		clientSideRendered: false,
		selectedSlabKey: null,
		selectedSlabInfo: null,
		customAmount: null,
		customInputFocused: null,
		customInputBlurred: null,
	};

	componentDidMount() {
		this.setState({
			clientSideRendered: true,
		});
	}

	onToggleChanged = value => {
		this.setState({
			isGiftCreditProduct: value,
		});
	};

	handleCurrencyChange = e => {
		this.setState({ selectedCurrency: e.target.value });
	};

	handleSlabClick = (selectedSlabKey, selectedSlabInfo) => {
		this.setState({
			selectedSlabKey,
			selectedSlabInfo,
		});
	};

	handleCustomInputChange = e => {
		this.setState({
			customAmount: e.target.value,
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
				key={key}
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
		return (
			<div className='currency-dropdown'>
				<select
					value={selectedCurrency}
					onChange={this.handleCurrencyChange}
				>
					<option value='USD'>$ USD</option>
					<option value='EUR'>$ EUR</option>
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
		return (
			<>
				<LSpan
					id='currency-text-custom-input'
					className='currency-text'
				>
					{selectedCurrency}
				</LSpan>
				<input
					type='number'
					id='custom-amount-input'
					className='custom-amount-input'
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
		} = this.props;
		const {
			selectedCurrency,
			isGiftCreditProduct,
			selectedSlabKey,
			selectedSlabInfo,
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
			return (
				<SlabTab
					handleSlabClick={() => this.handleSlabClick(key, slabsObj)}
					isSelected={key === selectedSlabKey}
					slabWidth={slabWidth}
					denomination={denomination}
					discountPercent={discountPercent}
					slabType={slabType}
					booster={booster}
					discountTextColor={discountTextColor}
					discountContainerColor={discountContainerColor}
				/>
			);
		});
	};

	renderFooterCTA = () => (
		<div className='footer-cta-container'>
			<LSpan className='cta-text'>
				{this.state.selectedSlabKey !== null
					? strings.PURCHASE_AND_GIFT_CREDITS.CTA_TEXT.BUY_NOW
					: strings.PURCHASE_AND_GIFT_CREDITS.CTA_TEXT.GET_CREDITS}
			</LSpan>
		</div>
	);

	render() {
		const {
			isGiftCreditProduct,
			clientSideRendered,
			selectedSlabKey,
			selectedSlabInfo,
			customAmount,
			selectedCurrency,
		} = this.state;
		let slabWidth = null;
		if (clientSideRendered) {
			slabWidth = `${(window.innerWidth - 48) / 2}px`;
		}
		return (
			<div className='purchase-and-gift-credits-container'>
				<HelmetUtilities {...this.props.helmetFunctions} />

				<LH2 className='why-credits-heading-text'>
					{strings.PURCHASE_AND_GIFT_CREDITS.HEADING}
				</LH2>

				<div className='pitchElements'>{this.renderCreditsPitch()}</div>

				<div className='is-gift-credits-toggle-container'>
					<div className='is-gift-credit-toggle'>
						<LSpan className='is-gift-credits-text'>
							{strings.PURCHASE_AND_GIFT_CREDITS.IS_GIFT_CREDITS}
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
							{strings.PURCHASE_AND_GIFT_CREDITS.SELECT_CURRENCY}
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
											.CUSTOM_AMOUNT_SECTION.HEADING
									}
								</LSpan>
								<LSpan className='custom-amount-sub-text'>
									{
										strings.PURCHASE_AND_GIFT_CREDITS
											.CUSTOM_AMOUNT_SECTION.SUB_TEXT
									}
								</LSpan>
								<div className='custom-input-container'>
									{this.renderCustomInput()}
								</div>
								<Conditional if={customAmount}>
									<LSpan className='custom-amount-credits-info'>
										{isGiftCreditProduct
											? strings.PURCHASE_AND_GIFT_CREDITS
													.CUSTOM_AMOUNT_SECTION
													.CREDITS_GAINED_TEXT
													.GIFT_CREDIT
											: strings.PURCHASE_AND_GIFT_CREDITS
													.CUSTOM_AMOUNT_SECTION
													.CREDITS_GAINED_TEXT
													.SELF_CREDIT}
										<b>{` $125 `}</b>
										{strings.formatString(
											strings.PURCHASE_AND_GIFT_CREDITS
												.CUSTOM_AMOUNT_SECTION
												.CREDITS_GAINED_TEXT
												.DISCOUNT_PERCENT,
											'20%',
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
					<div className='redemption-section-elements'>
						{this.renderRedemptionSection()}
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

				<div className='cta-footer-button'>
					{this.renderFooterCTA()}
				</div>
			</div>
		);
	}
}

PurchaseAndGiftCredits.propTypes = {
	creditsDiscountedSlabs: PropTypes.object,
	creditsDiscountedDenominations: PropTypes.object,
};

const mapStateToProps = state => ({
	creditsDiscountedSlabs: StateUtils.getCreditsDiscountedSlabs(state),
	creditsDiscountedDenominations: StateUtils.getCreditsDiscountedDenominations(
		state,
	),
});

export default connect(mapStateToProps)(PurchaseAndGiftCredits);
