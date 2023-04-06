import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'clea... Remove this comment to see the full error message
import Cleave from 'cleave.js/react';

import {
	getType,
	isValidCardNumber as isValidCardNumberfromCardUtils,
	isValidCvc,
	isValidExpiryText,
	isValidName,
	normalizeCardNumber,
} from 'Utils/cardUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';

import { strings } from 'Constants/strings';

import InputFieldAnimated from '../common/inputFieldAnimated';
import InputFieldValidated from '../common/inputFieldValidated';
import LSpan from '../common/localizedTags/localizedSpan';
import PaymentCardComponentBase from '../common/paymentCardComponent';

class PaymentCardComponentElements extends PaymentCardComponentBase {
	render() {
		const { paymentCard, forceValidate, showAddress, onShowPayment } =
			this.props;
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
		const isValidCardNumber = isValidCardNumberfromCardUtils(cardNumber);
		const cardType = getType(normalizeCardNumber(cardNumber));
		const cardImageId = `card-${cardType.replace(/\s/g, '').toLowerCase()}`;
		const expiryText = this.getExpiryText();
		const expiryErrorText = expiryText.length === 5 ? 'EXPIRED' : 'INVALID';

		return (
			<div
				className='payment-details-wrapper'
				onFocus={onShowPayment}
				onClick={onShowPayment}
			>
				<div className='card-number-type-wrapper'>
					<div
						className={`card-number-field ${
							!isValidCardNumber && forceValidate ? 'error' : ''
						}`}
					>
						<LSpan>{strings.PMP_CARD_NUMBER.title}</LSpan>
						<Cleave
							placeholder={strings.PMP_CARD_NUMBER.hint}
							className='card-number'
							options={{ creditCard: true }}
							// @ts-expect-error TS(7006): Parameter 'e' implicitly has an 'any' type.
							onChange={e =>
								this.handleCardNumberChange(e.target.value)
							}
							type='tel'
						/>
					</div>
					<div className='card-type-wrapper'>
						<svg xmlns='http://www.w3.org/2000/svg'>
							<use
								xlinkHref={`/static/svg/cards.svg#${cardImageId}`}
							/>
						</svg>
					</div>
				</div>
				<div className='card-expiry-cvv-wrapper'>
					<div className='card-expiry-field'>
						<LSpan>{strings.PMP_CARD_EXPIRY.title}</LSpan>
						<InputFieldValidated
							className='card-expiry'
							label={strings.PMP_CARD_EXPIRY.hint}
							maxLength={5}
							onChange={this.onExpiryChange}
							errorText={expiryErrorText}
							forceValidate={forceValidate}
							value={expiryText}
							validationFunc={isValidExpiryText}
							autoComplete='cc-exp'
							type='tel'
						/>
					</div>
					<div className='card-cvv-field'>
						<LSpan>{strings.PMP_CARD_CVV.title}</LSpan>
						<InputFieldValidated
							className='card-cvv'
							label='***'
							onChange={this.onCVVChange}
							value={cvv}
							maxLength={4}
							validationFunc={val => isValidCvc(val, cardNumber)}
							forceValidate={forceValidate}
							errorText={'!!'}
							autoComplete='cc-csc'
							type='tel'
						/>
					</div>
				</div>
				<div className='card-holder-field'>
					<LSpan>{strings.PMP_HOLDER_NAME.title}</LSpan>
					<InputFieldAnimated
						className='card-name'
						label={strings.PMP_HOLDER_NAME.hint}
						onChange={this.onCardHolderNameChange}
						value={cardHolderName}
						// @ts-expect-error TS(2769): No overload matches this call.
						validationFunc={() => isValidName(cardHolderName)}
						forceValidate={forceValidate}
						autoComplete='cc-name'
					/>
				</div>
				<div className={showAddress ? '' : 'core-hide'}>
					<span className='address-error'>
						Please also fill out the additional information below.
					</span>
					<div className='address-wrapper'>
						<span>Address Line 1</span>
						<InputFieldAnimated
							className='card-address-1'
							label='Address Line 1'
							onChange={val =>
								this.onAddressChange('addressLine1', val)
							}
							value={addressLine1}
							autoComplete='address-line1'
						/>
					</div>
					<div className='address-wrapper'>
						<span>Address Line 2</span>
						<InputFieldAnimated
							className='card-address-2'
							label='Address Line 2'
							onChange={val =>
								this.onAddressChange('addressLine2', val)
							}
							value={addressLine2}
							autoComplete='address-line2'
						/>
					</div>
					<div className='parent-address-wrapper'>
						<div className='address-wrapper'>
							<span>City</span>
							<InputFieldAnimated
								className='card-address-city'
								label='City'
								onChange={val =>
									this.onAddressChange('addressCity', val)
								}
								value={addressCity}
								autoComplete='address-level2'
							/>
						</div>
						<div className='address-wrapper'>
							<span>State</span>
							<InputFieldAnimated
								className='card-address-state'
								label='State'
								onChange={val =>
									this.onAddressChange('addressState', val)
								}
								value={addressState}
								autoComplete='address-level1'
							/>
						</div>
						<div className='address-wrapper'>
							<span>Country</span>
							<InputFieldAnimated
								className='card-address-country'
								label='Country'
								onChange={val =>
									this.onAddressChange('addressCountry', val)
								}
								value={addressCountry}
								autoComplete='country'
							/>
						</div>
					</div>
					<div className='address-zip-wrapper'>
						<span>Zip Code</span>
						<InputFieldAnimated
							className='card-address-zip'
							label='Zip Code'
							onChange={val =>
								this.onAddressChange('addressZip', val)
							}
							value={addressZip}
							autoComplete='postal-code'
						/>
					</div>
				</div>
			</div>
		);
	}
}

const connectPaymentCardComponent = connect(
	mapStateToProps,
	mapDispatchToProps,
);
const createTermsOfUsePage = (comp: any) => connectPaymentCardComponent(comp);
const PaymentCardComponent = withRouter(
	createTermsOfUsePage(PaymentCardComponentElements),
);

export default PaymentCardComponent;
