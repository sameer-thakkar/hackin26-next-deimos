import React, { useMemo } from 'react';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Image from '@headout/aer/src/atoms/Image';
import Input from '@headout/aer/src/atoms/Input';
import Text from '@headout/aer/src/atoms/TextBlock';
import Container from '@headout/aer/src/layout/Container';
import ContainerItem from '@headout/aer/src/layout/ContainerItem';
import FormElement from '@headout/aer/src/molecules/FormElement';

import { CheckoutFieldType } from 'Components/common/paymentFields/interface';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackPaymentFieldAdded } from 'Utils/analytics';
import { getDefaultPaymentFieldErrorLabel } from 'Utils/cardUtils';
import { getImgixUrl } from 'Utils/imageUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import { identifyCardProvider, isValidCardNo } from 'Utils/paymentUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	CARD_NUMBER_PLACEHOLDER,
	SECURITY_COMPLIANCE_SVG,
} from 'Constants/constants';

import amex from 'Static/svg/desktop/amex.svg';
import creditCVV from 'Static/svg/desktop/credit-cvv.svg';
import creditFront from 'Static/svg/desktop/credit-front.svg';
import diners from 'Static/svg/desktop/diners.svg';
import discover from 'Static/svg/desktop/discover.svg';
import mastercard from 'Static/svg/desktop/mastercard.svg';
import visa from 'Static/svg/desktop/visa.svg';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import PaymentCardComponentBase from '../common/paymentCardComponent';

const CVVFieldWrapper = styled.div`
	width: 50%;
	padding-left: 12px;
`;

class BookingPaymentDetailsElements extends PaymentCardComponentBase {
	icon = creditFront;

	setPaymentCardIcon(number: any) {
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

		if (cardHolderName.length < 1 && !this.props.forceValidate) {
			(this as any).cardHolderError = null;
			this.forceUpdate();
			return;
		}

		(this as any).cardHolderError =
			cardHolderName.length < 1
				? this.getIntl().t('CARD_HOLDER_NAME_ERROR')
				: null;

		if (!(this as any).cardHolderError) {
			trackPaymentFieldAdded({
				fieldName: 'Card Holder Name',
				paymentType: 'CARD',
				paymentGateway: this.props.paymentGateway,
				paymentGatewayType: this.props.paymentGatewayType,
			});
		}

		if (!this.props.forceValidate) {
			this.forceUpdate();
		}
	};

	validateCardNo = () => {
		const { cardNumber } = this.props.paymentCard;

		if (cardNumber.length < 1 && !this.props.forceValidate) {
			(this as any).cardError = null;
			this.forceUpdate();
			return;
		}

		(this as any).cardError = !isValidCardNo(cardNumber)
			? getDefaultPaymentFieldErrorLabel(
					this.getIntl(),
					CheckoutFieldType.CARD_NUMBER,
			  )
			: null;

		if (!(this as any).cardError) {
			trackPaymentFieldAdded({
				fieldName: 'Card Number',
				paymentType: 'CARD',
				paymentGateway: this.props.paymentGateway,
				paymentGatewayType: this.props.paymentGatewayType,
			});
		}

		if (!this.props.forceValidate) {
			this.forceUpdate();
		}
	};

	validateCardCVV = () => {
		const { cvv } = this.props.paymentCard;
		if (cvv.length < 1 && !this.props.forceValidate) {
			(this as any).cardCVVError = null;
			this.forceUpdate();
			return;
		}

		(this as any).cardCVVError =
			cvv.length < 3
				? getDefaultPaymentFieldErrorLabel(
						this.getIntl(),
						CheckoutFieldType.CVV,
				  )
				: null;

		if (!(this as any).cardCVVError) {
			trackPaymentFieldAdded({
				fieldName: 'CVV',
				paymentType: 'CARD',
				paymentGateway: this.props.paymentGateway,
				paymentGatewayType: this.props.paymentGatewayType,
			});
		}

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
			(this as any).cardExpiryError = null;
			this.forceUpdate();
			return;
		}

		// Valid Current Year
		if (
			Number(month) < 1 ||
			Number(month) > 12 ||
			Number(year) < customCurrentYear
		) {
			(this as any).cardExpiryError = getDefaultPaymentFieldErrorLabel(
				this.getIntl(),
				CheckoutFieldType.EXPIRY_DATE,
			);
		} else if (
			Number(month) < customMonth &&
			Number(year) === customCurrentYear
		) {
			(this as any).cardExpiryError = getDefaultPaymentFieldErrorLabel(
				this.getIntl(),
				CheckoutFieldType.EXPIRY_DATE,
			);
		} else {
			(this as any).cardExpiryError = null;
		}

		if (!(this as any).cardExpiryError) {
			trackPaymentFieldAdded({
				fieldName: 'Expiry',
				paymentType: 'CARD',
				paymentGateway: this.props.paymentGateway,
				paymentGatewayType: this.props.paymentGatewayType,
			});
		}

		if (!this.props.forceValidate) {
			this.forceUpdate();
		}
	};

	render() {
		const intl = this.getIntl();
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
			<>
				<Container tailwind='mt-4' direction='col'>
					<ContainerItem
						tailwind={(this as any).cardError ? 'mb-6' : 'mb-3'}
					>
						<FormElement
							size='full'
							title={intl.t('PMP_CARD_NUMBER.title')}
							error={(this as any).cardError}
							noSubtitle
						>
							<Input
								className={`card-number-field ${
									(this as any).cardError ? 'input-error' : ''
								}`}
								placeholder={CARD_NUMBER_PLACEHOLDER}
								size='full'
								id='credit-card-number'
								pattern='[0-9\s]{13,19}'
								type='tel'
								handleBlur={this.validateCardNo}
								handleChange={this.handleCardNumberChange}
								value={this.getCardNumberText()}
								maxLength={19}
								icon={this.icon}
								tailwind={`fs-block ${
									(this as any).cardError
										? 'border-rhapsody focus:border-rhapsody'
										: ''
								}`}
								autoComplete='cc-number'
							/>
						</FormElement>
					</ContainerItem>
					<ContainerItem
						tailwind={
							(this as any).cardExpiryError ||
							(this as any).cardCVVError
								? 'mb-5'
								: 'mb-1.5'
						}
					>
						<Container
							size='full'
							tailwind='w-full 2 mb-2 fs-block'
							align='end'
						>
							<ContainerItem width='1/2' tailwind='relative'>
								<FormElement
									size='full'
									title={intl.t('PMP_CARD_EXPIRY.title')}
									error={(this as any).cardExpiryError}
									tailwind='relative-payment-card-component'
									noSubtitle
								>
									<Input
										className={`card-expiry-field ${
											(this as any).cardExpiryError
												? 'input-error'
												: ''
										}`}
										placeholder={intl.t(
											'PMP_CARD_EXPIRY.hint',
										)}
										type='tel'
										size='full'
										label={intl.t('PMP_CARD_EXPIRY.title')}
										maxLength={5}
										id='credit-card-expiry'
										value={expiryText}
										tailwind={`fs-block ${
											(this as any).cardExpiryError
												? 'border-rhapsody'
												: ''
										}`}
										handleChange={this.onExpiryChange}
										handleBlur={this.validateCardExpiry}
										autoComplete='cc-exp'
									/>
								</FormElement>
							</ContainerItem>

							<CVVFieldWrapper>
								<FormElement
									size='full'
									title={intl.t('PMP_CARD_CVV.title')}
									error={(this as any).cardCVVError}
									noSubtitle
								>
									<Input
										className={`card-cvv-field ${
											(this as any).cardCVVError
												? 'input-error'
												: ''
										}`}
										placeholder=''
										size='full'
										type='tel'
										id='credit-card-cvv'
										label={intl.t('PMP_CARD_CVV.title')}
										handleChange={this.onCVVChange}
										value={cvv}
										handleBlur={this.validateCardCVV}
										maxLength={4}
										tailwind={`fs-block ${
											(this as any).cardCVVError
												? 'border-rhapsody'
												: ''
										}`}
										icon={creditCVV}
										autoComplete='cc-csc'
									/>
								</FormElement>
							</CVVFieldWrapper>
						</Container>
					</ContainerItem>
					<ContainerItem
						tailwind={
							(this as any).cardHolderError ? 'mb-6' : 'mb-3'
						}
					>
						<FormElement
							size='full'
							title={intl.t('PMP_HOLDER_NAME.title')}
							error={(this as any).cardHolderError}
							noSubtitle
						>
							<Container tailwind='w-full' direction='col'>
								<ContainerItem>
									<Input
										className={
											(this as any).cardHolderError
												? 'input-error'
												: ''
										}
										size='full'
										id='credit-card-name'
										handleChange={
											this.onCardHolderNameChange
										}
										value={cardHolderName}
										placeholder={cardHolderName}
										handleBlur={this.validateCardHolderName}
										tailwind={`fs-block ${
											(this as any).cardHolderError
												? 'border-rhapsody'
												: ''
										}`}
										autoComplete='cc-name'
										noSubtitle
									/>
								</ContainerItem>
							</Container>
						</FormElement>
					</ContainerItem>

					<ContainerItem>
						<Text
							className={'block'}
							typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
							color={colors.GREY['44']}
						>
							{intl.t('PMPCMN_CARD_SECURE_TEXT')}
						</Text>
					</ContainerItem>
				</Container>

				<Container>
					<Image
						fit='contain'
						style={{ width: 250 }}
						tailwind='mt-2'
						alt='security compliance SVG'
						src={getImgixUrl({
							url: SECURITY_COMPLIANCE_SVG,
							height: 16,
							quality: 50,
						})}
					/>
				</Container>
			</>
		);
	}
}

const connectPaymentCardComponent = (Inner: any) => (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(
		() => mapDispatchToProps(dispatch, ownProps),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[dispatch],
	);
	return <Inner {...ownProps} {...stateProps} {...dispatchProps} />;
};

const createTermsOfUsePage = (comp: any) => connectPaymentCardComponent(comp);

const BookingPaymentDetailsConnected = withRouter(
	createTermsOfUsePage(BookingPaymentDetailsElements),
);

export default function BookingPaymentDetails(props: any) {
	const intl = useIntlAdapter() as TIntlAdapter<string, string>;
	return <BookingPaymentDetailsConnected {...props} intl={intl} />;
}
