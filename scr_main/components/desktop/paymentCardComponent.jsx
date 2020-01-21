import React from 'react';
import { withRouter } from 'react-router';
import { connect } from 'react-redux';
import InputFieldAnimated from '../common/inputFieldAnimated';
import InputFieldValidated from '../common/inputFieldValidated';
import CardUtils from 'Utils/cardUtils';
import PaymentCardComponentBase from '../common/paymentCardComponent';
import { strings } from 'Constants/strings';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';

class PaymentCardComponentElements extends PaymentCardComponentBase {
	render() {
		const { paymentCard, forceValidate, showAddress } = this.props;
		const {
			cardHolderName,
			cardNumber,
			cvv,
			addressLine1,
			addressLine2,
			addressCity,
			addressState,
			addressCountry,
			addressZip,
		} = paymentCard;
		const isValidCardNumber = CardUtils.isValidCardNumber(cardNumber);
		const cardType =
			!forceValidate || isValidCardNumber
				? CardUtils.getType(CardUtils.normalizeCardNumber(cardNumber))
				: 'error';
		const cardImageId = `card-${cardType.replace(/\s/g, '').toLowerCase()}`;
		const expiryText = this.getExpiryText();
		const expiryErrorText =
			expiryText.length === 5
				? strings.PAYMENT_CARD.ERROR.EXPIRED
				: strings.PAYMENT_CARD.ERROR.INCOMPLETE;
		return (
			<div className='payment-card-wrapper'>
				<div className='payment-card-header-wrapper'>
					<div className='payment-card-header sub-header'>
						<LSpan>{strings.PMPCMN_PAYMENT_DETAILS}</LSpan>
					</div>
				</div>
				<div className='card-user-fields-wrapper'>
					<form>
						<div className='card-details-wrapper'>
							<div
								className={`card-number-wrapper field-wrapper ${
									!isValidCardNumber && forceValidate
										? 'error'
										: ''
								}`}
							>
								<InputFieldAnimated
									className='card-number'
									label={strings.PMP_CARD_NUMBER.title}
									onChange={this.handleCardNumberChange}
									value={this.getCardNumberText()}
									maxLength={19}
									autoComplete='cc-number'
								/>
								<svg xmlns='http://www.w3.org/2000/svg'>
									<use
										xlinkHref={`/static/svg/cards.svg#${cardImageId}`}
									/>
								</svg>
							</div>
							<div className='card-expiry-wrapper field-wrapper'>
								<InputFieldValidated
									className='card-expiry'
									label={strings.DCPPD_CARD_EXPIRY}
									maxLength={5}
									onChange={this.onExpiryChange}
									errorText={expiryErrorText}
									forceValidate={forceValidate}
									value={expiryText}
									validationFunc={CardUtils.isValidExpiryText}
									autoComplete='cc-exp'
								/>
							</div>
							<div className='card-cvv-wrapper field-wrapper'>
								<InputFieldValidated
									className='card-cvv'
									label={strings.PMP_CARD_CVV.title}
									onChange={this.onCVVChange}
									value={cvv}
									maxLength={4}
									validationFunc={val =>
										CardUtils.isValidCvc(val, cardNumber)
									}
									forceValidate={forceValidate}
									errorText={'!!'}
									autoComplete='cc-csc'
								/>
							</div>
						</div>
						<div className='card-holder-name-wrapper field-wrapper'>
							<InputFieldValidated
								className='card-name'
								label={strings.PMP_HOLDER_NAME.title}
								onChange={this.onCardHolderNameChange}
								onBlur={this.handleCardHolderNameBlur}
								value={cardHolderName}
								validationFunc={CardUtils.isValidName}
								forceValidate={forceValidate}
								errorText={'REQUIRED'}
								autoComplete='cc-name'
							/>
						</div>
					</form>
					<form>
						<div className={showAddress ? '' : 'core-hide'}>
							<span className='address-error'>
								Please also fill out the additional information
								below.
							</span>
							<div className='address-wrapper field-wrapper'>
								<div className='address-sub-wrapper field-wrapper'>
									<InputFieldAnimated
										className='card-address-1'
										label='Address Line 1'
										onChange={val =>
											this.onAddressChange(
												'addressLine1',
												val,
											)
										}
										value={addressLine1 || ''}
										autoComplete='address-line1'
									/>
								</div>
								<div className='address-sub-wrapper field-wrapper'>
									<InputFieldAnimated
										className='card-address-2'
										label='Address Line 2'
										onChange={val =>
											this.onAddressChange(
												'addressLine2',
												val,
											)
										}
										value={addressLine2 || ''}
										autoComplete='address-line2'
									/>
								</div>
							</div>
							<div className='address-wrapper field-wrapper'>
								<div className='address-sub-wrapper field-wrapper'>
									<InputFieldAnimated
										className='card-address-city'
										label='City'
										onChange={val =>
											this.onAddressChange(
												'addressCity',
												val,
											)
										}
										value={addressCity || ''}
										autoComplete='address-level2'
									/>
								</div>
								<div className='address-sub-wrapper field-wrapper'>
									<InputFieldAnimated
										className='card-address-state'
										label='State'
										onChange={val =>
											this.onAddressChange(
												'addressState',
												val,
											)
										}
										value={addressState || ''}
										autoComplete='address-level1'
									/>
								</div>
								<div className='address-sub-wrapper field-wrapper'>
									<InputFieldAnimated
										className='card-address-country'
										label='Country'
										onChange={val =>
											this.onAddressChange(
												'addressCountry',
												val,
											)
										}
										value={addressCountry || ''}
										autoComplete='country'
									/>
								</div>
							</div>
							<div className='field-wrapper'>
								<div className='address-zip-wrapper field-wrapper'>
									<InputFieldAnimated
										className='card-address-zip'
										label='Zip Code'
										onChange={val =>
											this.onAddressChange(
												'addressZip',
												val,
											)
										}
										value={addressZip || ''}
										autoComplete='postal-code'
									/>
								</div>
							</div>
						</div>
					</form>
				</div>
			</div>
		);
	}
}

const connectPaymentCardComponent = connect(
	mapStateToProps,
	mapDispatchToProps,
);
const createTermsOfUsePage = comp => connectPaymentCardComponent(comp);
const PaymentCardComponent = withRouter(
	createTermsOfUsePage(PaymentCardComponentElements),
);

export default PaymentCardComponent;
