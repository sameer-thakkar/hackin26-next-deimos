import React from 'react';
import { withRouter } from 'react-router';
import { connect } from 'react-redux';
import PaymentCardComponentBase from '../common/paymentCardComponent';
import { strings } from 'Constants/strings';
import { mapStateToProps, mapDispatchToProps } from 'Utils/mappedProps';

import {
	Container,
	ContainerItem,
	TextBlock as Text,
	FormElement,
	Input,
	Image,
} from '@headout/aer';

import creditFront from '../../../static/svg/desktop/credit-front';
import creditCVV from '../../../static/svg/desktop/credit-cvv';
import mastercard from '../../../static/svg/desktop/mastercard';
import visa from '../../../static/svg/desktop/visa';
import diners from '../../../static/svg/desktop/diners';
import amex from '../../../static/svg/desktop/amex';
import discover from '../../../static/svg/desktop/discover';
import PaymentUtils from 'Utils/paymentUtils';
import ImageUtils from 'Utils/imageUtils';
class PaymentCardComponentElements extends PaymentCardComponentBase {
	icon = creditFront;

	setPaymentCardIcon(number) {
		const cardProvider = PaymentUtils.identifyCardProvider(number);
		if (cardProvider === 'visa') {
			this.icon = visa;
		} else if (cardProvider === 'mastercard') {
			this.icon = mastercard;
		} else if (cardProvider === 'diners') {
			this.icon = diners;
		} else if (cardProvider === 'amex') {
			this.icon = amex;
		} else if (cardProvider === 'discover') {
			this.icon = discover;
		} else {
			this.icon = creditFront;
		}
	}

	validateCardHolderName = () => {
		const { cardHolderName } = this.props.paymentCard;

		if (cardHolderName.length < 1 && !this.props.forceValidate) {
			this.cardHolderError = null;
			this.forceUpdate();
			return;
		}

		this.cardHolderError =
			cardHolderName.length < 1
				? strings.CPUD_ENTER_CREDIT_CARD_EROR
				: null;
		if (!this.props.forceValidate) {
			this.forceUpdate();
		}
	};

	validateCardNo = () => {
		const { cardNumber } = this.props.paymentCard;

		if (cardNumber.length < 1 && !this.props.forceValidate) {
			this.cardError = null;
			this.forceUpdate();
			return;
		}

		this.cardError = !PaymentUtils.isValidCardNo(cardNumber)
			? strings.CPUD_ENTER_VALID_CARD
			: null;
		if (!this.props.forceValidate) {
			this.forceUpdate();
		}
	};

	validateCardCVV = () => {
		const { cvv } = this.props.paymentCard;

		if (cvv.length < 1 && !this.props.forceValidate) {
			this.cardCVVError = null;
			this.forceUpdate();
			return;
		}

		this.cardCVVError = cvv.length < 3 ? strings.CPUD_MIN_CVV_ERROR : null;

		this.sendCheckoutAnalyticEvents();

		if (!this.props.forceValidate) {
			this.forceUpdate();
		}
	};

	validateCardExpiry = () => {
		const { month, year } = this.props.paymentCard;
		const d = new Date();
		const currentYear = d.getFullYear();
		const customCurrentYear = Number(currentYear.toString().substr(-2));
		const customMonth = d.getMonth();

		if (month.length < 1 && year.length < 1 && !this.props.forceValidate) {
			this.cardExpiryError = null;
			this.forceUpdate();
			return;
		}

		// Valid Current Year
		if (
			Number(month) < 1 ||
			Number(month) > 12 ||
			Number(year) < customCurrentYear
		) {
			this.cardExpiryError = strings.CPUD_EXPIRED_CARD_ERROR;
		} else if (
			Number(month) < customMonth &&
			Number(year) === customCurrentYear
		) {
			this.cardExpiryError = strings.CPUD_EXPIRED_CARD_ERROR;
		} else {
			this.cardExpiryError = null;
		}

		if (!this.props.forceValidate) {
			this.forceUpdate();
		}
	};

	render() {
		const { paymentCard, forceValidate } = this.props;
		const { cardHolderName, cvv } = paymentCard;

		if (forceValidate) {
			this.validateCardHolderName();
			this.validateCardNo();
			this.validateCardCVV();
			this.validateCardExpiry();
		}

		const expiryText = this.getExpiryText();
		return (
			<Container direction='col' tailwind='mt-4'>
				<ContainerItem>
					<Container
						tailwind='w-full'
						direction='col'
						tailwind='w-full'
					>
						<Text size='2' weight='bold' color='davy-grey'>
							{strings.PMP_HOLDER_NAME.title}
						</Text>

						<ContainerItem>
							<Container
								align='center'
								tailwind='w-full mt-2 mb-2'
							>
								<ContainerItem
									width='1/2'
									tailwind='relative  pr-1.5'
								>
									<Input
										size='full'
										id='credit-card-name'
										handleChange={
											this.onCardHolderNameChange
										}
										value={cardHolderName}
										placeholder={cardHolderName}
										handleBlur={this.validateCardHolderName}
										tailwind={`fs-block ${
											this.cardHolderError
												? 'border-rhapsody'
												: ''
										}`}
										autoComplete='cc-name'
									/>
									{this.cardHolderError ? (
										<Text
											size='1.5'
											color='rhapsody'
											tailwind='mt-1 absolute'
											style={{ bottom: -24 }}
										>
											{this.cardHolderError}
										</Text>
									) : null}
								</ContainerItem>

								<ContainerItem width='1/2' tailwind='pl-1.5'>
									<Image
										fit='contain'
										src={ImageUtils.getImgixUrl({
											url:
												'https://cdn-s3.headout.com/assets/images/checkout/card-list.jpg',
											height: 16,
											quality: 50,
										})}
										height={2}
									/>
								</ContainerItem>
							</Container>
						</ContainerItem>
					</Container>
				</ContainerItem>

				<ContainerItem tailwind='mt-4'>
					<Container size='full' tailwind='w-full 2 mb-2 fs-block'>
						<ContainerItem width='1/2' tailwind='pr-1.5'>
							<FormElement
								size='full'
								title={strings.PMP_CARD_NUMBER.title}
								error={this.cardError}
							>
								<Input
									placeholder='XXXX XXXX XXXX XXXX'
									size='full'
									id='credit-card-number'
									handleBlur={this.validateCardNo}
									handleChange={this.handleCardNumberChange}
									value={this.getCardNumberText()}
									maxLength={19}
									icon={this.icon}
									tailwind={`fs-block ${
										this.cardError ? 'border-rhapsody' : ''
									}`}
									autoComplete='cc-number'
								/>
							</FormElement>
						</ContainerItem>

						<ContainerItem
							width='1/4'
							tailwind='relative pl-1.5 pr-1.5'
						>
							<FormElement
								size='full'
								title={strings.DCPPD_CARD_EXPIRY}
								error={this.cardExpiryError}
								tailwind='relativePaymentCardComponent'
							>
								<Input
									placeholder='MM/YY'
									size='full'
									label={strings.DCPPD_CARD_EXPIRY}
									maxLength={5}
									id='credit-card-expiry'
									value={expiryText}
									tailwind={`fs-block ${
										this.cardExpiryError
											? 'border-rhapsody'
											: ''
									}`}
									handleChange={this.onExpiryChange}
									handleBlur={this.validateCardExpiry}
									autoComplete='cc-exp'
								/>
							</FormElement>
						</ContainerItem>

						<ContainerItem width='1/4' tailwind='relative pl-1.5'>
							<FormElement
								size='full'
								title={strings.PMP_CARD_CVV.title}
								error={this.cardCVVError}
							>
								<Input
									placeholder=''
									size='full'
									id='credit-card-cvv'
									label={strings.PMP_CARD_CVV.title}
									handleChange={this.onCVVChange}
									value={cvv}
									handleBlur={this.validateCardCVV}
									maxLength={4}
									tailwind={`fs-block ${
										this.cardCVVError
											? 'border-rhapsody'
											: ''
									}`}
									icon={creditCVV}
									autoComplete='cc-csc'
								/>
							</FormElement>
						</ContainerItem>
					</Container>
				</ContainerItem>

				<ContainerItem tailwind='mt-4'>
					<Text size='1.5'>{strings.PMPCMN_CARD_SECURE_TEXT}</Text>
				</ContainerItem>
			</Container>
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
