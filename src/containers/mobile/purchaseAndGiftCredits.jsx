/* Node Dependencies */
import React, { Component } from 'react';

/* Components/Containers */
import LH2 from 'Components/core/common/localizedTags/localizedHeading2';
import HeadoutCreditsPitch from 'Components/common/headoutCreditsPitch';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import ToggleButton from 'Components/common/toogleButton';
import EmbedSVG from 'Components/core/common/embedSVG';
import Conditional from 'Components/core/common/conditional';
import CollapsibleQuestionAnswer from 'Components/common/collapsibleQuestionAnswer';

/* Utilities */
import chevronDown from 'Static/svg/product-page.svg';

/* Constants */
import { strings } from 'Constants/strings';
import { PURCHASE_AND_GIFT_CREDITS_GIFS } from 'Constants/constants';

class PurchaseAndGiftCredits extends Component {
	state = {
		isGiftCreditToggle: false,
		selectedCurrency: 'USD',
	};

	onToggleChanged = e => {
		this.setState({
			isGiftCreditToggle: e.target.checked,
		});
	};

	handleCurrencyChange = e => {
		this.setState({ selectedCurrency: e.target.value });
	};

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

	render() {
		const { isGiftCreditToggle } = this.state;
		return (
			<div className='purchase-and-gift-credits-container'>
				<LH2 className='why-credits-heading-text'>
					{strings.PURCHASE_AND_GIFT_CREDITS.HEADING}
				</LH2>

				<div className='pitchElements'>{this.renderCreditsPitch()}</div>

				<div className='is-gift-credits-toggle-container'>
					<div className='is-gift-credit-toggle'>
						<LSpan className='is-gift-credits-text'>
							{strings.PURCHASE_AND_GIFT_CREDITS.IS_GIFT_CREDITS}
						</LSpan>
						<ToggleButton
							id={'gift-credits-checkbox'}
							onToggleChanged={this.onToggleChanged}
							checked={isGiftCreditToggle}
						/>
					</div>
					<Conditional if={isGiftCreditToggle}>
						<LSpan className='gift-credits-text'>
							{
								strings.PURCHASE_AND_GIFT_CREDITS
									.GIFT_CREDIT_SUB_TEXT
							}
						</LSpan>
					</Conditional>
				</div>

				<div className='currency-selector-container'>
					<LH2 className='heading-text'>
						{strings.PURCHASE_AND_GIFT_CREDITS.SELECT_CURRENCY}
					</LH2>
					<div className='currency-dropdown-container'>
						{this.renderCurrencyDropDown()}
					</div>
				</div>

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
			</div>
		);
	}
}

export default PurchaseAndGiftCredits;
