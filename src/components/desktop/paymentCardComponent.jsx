import React from 'react';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import PaymentCardComponentBase from '../common/paymentCardComponent';
import { strings } from 'Constants/strings';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import {
	Container,
	ContainerItem,
	FormElement,
	Image,
	Input,
	TextBlock as Text,
} from '@headout/aer';
import creditFront from 'Static/svg/desktop/credit-front.svg';
import creditCVV from 'Static/svg/desktop/credit-cvv.svg';
import mastercard from 'Static/svg/desktop/mastercard.svg';
import visa from 'Static/svg/desktop/visa.svg';
import diners from 'Static/svg/desktop/diners.svg';
import amex from 'Static/svg/desktop/amex.svg';
import discover from 'Static/svg/desktop/discover.svg';
import { identifyCardProvider, isValidCardNo } from 'Utils/paymentUtils';
import { getImgixUrl } from 'Utils/imageUtils';
import {
	CARD_NUMBER_PLACEHOLDER,
	SECURITY_COMPLIANCE_SVG,
} from 'Constants/constants';
import AcceptedPaymentMethods from 'Components/common/acceptedPaymentMethods';
import Conditional from 'Components/common/conditional';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { trackPaymentFieldAdded } from 'Utils/analytics';

class PaymentCardComponentElements extends PaymentCardComponentBase {
	icon = creditFront;

	setPaymentCardIcon(number) {
		const cardProvider = identifyCardProvider(number);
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

		if (cardHolderName?.length < 1 && !this.props.forceValidate) {
			this.cardHolderError = null;
			this.forceUpdate();
			return;
		}

		trackPaymentFieldAdded({
			fieldName: 'Card Holder Name',
			paymentType: 'CARD',
		});

		this.cardHolderError =
			cardHolderName?.length < 1
				? strings.CPUD_ENTER_CREDIT_CARD_EROR
				: null;
		if (!this.props.forceValidate) {
			this.forceUpdate();
		}
	};

	validateCardNo = () => {
		const { cardNumber } = this.props.paymentCard;

		if (cardNumber?.length < 1 && !this.props.forceValidate) {
			this.cardError = null;
			this.forceUpdate();
			return;
		}

		trackPaymentFieldAdded({
			fieldName: 'Card Number',
			paymentType: 'CARD',
		});

		this.cardError = !isValidCardNo(cardNumber)
			? strings.CPUD_ENTER_VALID_CARD
			: null;
		if (!this.props.forceValidate) {
			this.forceUpdate();
		}
	};

	validateCardCVV = () => {
		const { cvv } = this.props.paymentCard;
		if (cvv?.length < 1 && !this.props.forceValidate) {
			this.cardCVVError = null;
			this.forceUpdate();
			return;
		}
		trackPaymentFieldAdded({
			fieldName: 'CVV',
			paymentType: 'CARD',
		});
		this.cardCVVError = cvv?.length < 3 ? strings.CPUD_MIN_CVV_ERROR : null;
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
		if (
			month?.length < 1 &&
			year?.length < 1 &&
			!this.props.forceValidate
		) {
			this.cardExpiryError = null;
			this.forceUpdate();
			return;
		}

		trackPaymentFieldAdded({
			fieldName: 'Expiry',
			paymentType: 'CARD',
		});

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
		const { paymentCard, paymentMethodsInfo, forceValidate } = this.props;
		const { cardHolderName, cvv } = paymentCard;

		if (forceValidate) {
			this.validateCardHolderName();
			this.validateCardNo();
			this.validateCardCVV();
			this.validateCardExpiry();
		}

		const expiryText = this.getExpiryText();
		return (
			<>
				<Container direction='col' tailwind='mt-4'>
					<ContainerItem
						tailwind={this.cardHolderError ? 'mb-2.5' : ''}
					>
						<FormElement
							size='full'
							title={strings.PMP_HOLDER_NAME.title}
							error={this.cardHolderError}
							noSubtitle
						>
							<Container tailwind='w-full' direction='col'>
								<Container>
									<ContainerItem
										width='1/2'
										tailwind='relative pr-3'
									>
										<Input
											size='full'
											id='credit-card-name'
											handleChange={
												this.onCardHolderNameChange
											}
											value={cardHolderName}
											placeholder={cardHolderName}
											handleBlur={
												this.validateCardHolderName
											}
											tailwind={`fs-block ${
												this.cardHolderError
													? 'border-rhapsody'
													: ''
											}`}
											autoComplete='cc-name'
											noSubtitle
											data-clarity-mask='True'
										/>
									</ContainerItem>
								</Container>
							</Container>
						</FormElement>
					</ContainerItem>

					<Container direction='row' tailwind='mt-5 w-100'>
						<ContainerItem width='1/2'>
							<FormElement
								size='full'
								title={strings.PMP_CARD_NUMBER.title}
								error={this.cardError}
								noSubtitle
							>
								<Container tailwind='w-full' direction='col'>
									<Container>
										<ContainerItem tailwind='relative mr-3 w-full'>
											<Input
												placeholder={
													CARD_NUMBER_PLACEHOLDER
												}
												size='full'
												id='credit-card-number'
												handleBlur={this.validateCardNo}
												handleChange={
													this.handleCardNumberChange
												}
												value={this.getCardNumberText()}
												maxLength={19}
												icon={this.icon}
												tailwind={`fs-block ${
													this.cardError
														? 'border-rhapsody focus:border-rhapsody'
														: ''
												}`}
												autoComplete='cc-number'
												data-clarity-mask='True'
											/>
										</ContainerItem>
										<Conditional
											if={paymentMethodsInfo?.length <= 1}
										>
											<ContainerItem
												width='1/2'
												tailwind='pl-1.5 items-center'
											>
												<AcceptedPaymentMethods />
											</ContainerItem>
										</Conditional>
									</Container>
								</Container>
							</FormElement>
						</ContainerItem>

						<ContainerItem
							tailwind={
								this.cardError ||
								this.cardExpiryError ||
								this.cardCVVError
									? 'mb-2.5'
									: ''
							}
							width='1/2'
						>
							<Container
								size='full'
								tailwind='w-full 2 fs-block'
								align='end'
							>
								<ContainerItem
									tailwind='relative pr-1.5'
									width='1/2'
								>
									<FormElement
										size='full'
										title={strings.DCPPD_CARD_EXPIRY}
										error={this.cardExpiryError}
										tailwind='relative-payment-card-component'
										noSubtitle
									>
										<Input
											placeholder={
												strings.PMP_CARD_EXPIRY.hint
											}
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
											data-clarity-mask='True'
										/>
									</FormElement>
								</ContainerItem>

								<ContainerItem
									tailwind='relative pl-1.5 pr-1.5'
									width='1/2'
								>
									<FormElement
										size='full'
										title={strings.PMP_CARD_CVV.title}
										error={this.cardCVVError}
										noSubtitle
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
											data-clarity-mask='True'
										/>
									</FormElement>
								</ContainerItem>
							</Container>
						</ContainerItem>
					</Container>

					<ContainerItem tailwind='mt-4'>
						<Text
							className={'block'}
							typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
							color={colors.GREY['44']}
						>
							{strings.PMPCMN_CARD_SECURE_TEXT}
						</Text>
					</ContainerItem>
				</Container>

				<Container>
					<Image
						fit='contain'
						style={{ width: 250 }}
						tailwind='mt-2'
						src={getImgixUrl({
							url: SECURITY_COMPLIANCE_SVG,
							height: 16,
							quality: 70,
						})}
					/>
				</Container>
			</>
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
