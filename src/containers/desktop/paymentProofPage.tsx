import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Logo from 'Containers/common/logo';

import dayjs from 'Utils/dayjsUtil';
import { getParticipantsInfo } from 'Utils/paymentProof';
import { getBooking, getItineraryProductId } from 'Utils/stateUtils';

import { getAllPaxTypes } from 'Reducers/paxStore';

import { strings } from 'Constants/strings';

const Wrapper = styled.div`
	width: 842px;
	padding: 0px 48px;
	margin: 0 auto;
	height: 100vh;
	position: relative;
`;

const Border = styled.div`
	@media print {
		border-top: 8px solid #8000ff;
	}
`;

const FooterText = styled.p`
	font-family: halyard-text;
	font-size: 10px !important;
	font-weight: 300;
	line-height: 12px !important;
	letter-spacing: 0rem;
	text-align: left;
`;

const FooterLogo = styled.h2`
	font-family: halyard-display;
	font-size: 15px;
	font-weight: 500;
	line-height: 20px;
	letter-spacing: 0.6000000238418579px;
	text-align: left;
	margin-bottom: 4px;
`;

const RowContainer = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;
`;

const HeadingSpace = styled.div`
	margin-top: 64px;
`;

const Divider = styled.hr`
	margin-top: 8px;
	margin-bottom: 16px;
	border-top: 1px solid #c4c4c4;
`;

const BookingHeading = styled.p`
	font-family: halyard-text;
	font-size: 12px !important;
	font-weight: 500;
	line-height: 16px !important;
	letter-spacing: 0rem;
	text-align: left;
	margin-bottom: 4px;
`;

const BookingInfo = styled.p`
	font-family: halyard-text;
	font-size: 12px !important;
	font-weight: 300;
	line-height: 16px !important;
	letter-spacing: 0rem;
	text-align: left;
	margin-bottom: 2px;
`;

const BookingInfoNoMargin = styled.p`
	font-family: halyard-text;
	font-size: 12px !important;
	font-weight: 300;
	line-height: 16px !important;
	letter-spacing: 0rem;
	text-align: left;
`;

const DashedDivider = styled.div`
	height: 1px;
	background: repeating-linear-gradient(
		to right,
		#c4c4c4 0,
		#c4c4c4 10px,
		transparent 10px,
		transparent 12px
	);
	margin-top: 12px;
	margin-bottom: 16px;
`;

const ColumnContainer = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
	flex-direction: column;
`;

const LogoContainer = styled.div`
	padding-top: 56px;
	margin-bottom: 64px;
	img {
		width: 206px !important;
	}
`;

const TotalAmountText = styled.h2`
	font-family: halyard-text;
	font-size: 16px !important;
	font-weight: 500;
	line-height: 20px !important;
	letter-spacing: 0rem;
	text-align: left;
`;

const AmountText = styled.h2`
	font-family: halyard-text;
	font-size: 12px !important;
	font-weight: 500;
	line-height: 16px !important;
	letter-spacing: 0rem;
	text-align: right;
`;

const SelfAlignStart = styled.div`
	align-self: flex-start;
`;

const ParagraphContainer = styled.div`
	margin-top: 32px;
`;

const ParagraphTextWithSpacing = styled.p`
	font-family: halyard-text;
	font-size: 10px !important;
	font-weight: 300;
	line-height: 16px !important;
	letter-spacing: 0rem;
	text-align: left;
	margin-top: 4px;
`;

const ParagraphText = styled.p`
	font-family: halyard-text;
	font-size: 10px !important;
	font-weight: 300;
	line-height: 16px !important;
	letter-spacing: 0rem;
	text-align: left;
`;

const BoldText = styled.span`
	font-weight: 500 !important;
`;

const MainHeading = styled.h2`
	font-family: halyard-display;
	font-size: 18px !important;
	font-weight: 500;
	line-height: 24px !important;
	letter-spacing: 0.6000000238418579px;
	text-align: left;
`;

const ColumnAlignStart = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;
	flex-direction: column;
	align-items: flex-start;
`;

const SubHeading = styled.h3`
	font-family: halyard-text;
	font-size: 14px !important;
	font-weight: 500;
	line-height: 20px !important;
	letter-spacing: 0rem;
	text-align: left;
	color: #444444;
	margin-bottom: 2px;
`;

const RowContainerWidthMd = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;
	width: 200px;
`;

const ContactContainer = styled.div`
	width: 280px;
	display: flex;
	justify-content: space-between;
	align-items: center;
`;

const VerticalDivider = styled.div`
	border-left: 1px solid #c4c4c4;
	height: 33px;
	align-self: center;
`;

const FooterContainer = styled.div`
	position: absolute;
	bottom: 0;
	margin: 0 auto;
	margin-bottom: 32px;
	display: flex;
	justify-content: space-between;
	align-items: center;
	width: 794px;
	padding-right: 48px;
`;

const SubInfo = styled.h3`
	font-family: halyard-text;
	font-size: 12px !important;
	font-weight: 300;
	line-height: 16px !important;
	letter-spacing: 0rem;
	text-align: left;
	color: #444444;
`;

const FooterPage = styled.div`
	font-family: halyard-text;
	font-size: 10px !important;
	font-weight: 400;
	line-height: 12px !important;
	letter-spacing: 0rem;
	align-self: flex-end;
	color: #444444;
`;

// @ts-expect-error TS(7031): Binding element 'booking' implicitly has an 'any' ... Remove this comment to see the full error message
function PaymentProofPage({ booking, itineraryId, paxTypes }) {
	const isCombo = booking.bookingResponse.bookings.length > 1 ? true : false;
	const paymentData = {
		name: booking?.bookingResponse?.bookings[0]?.bookingUserFields[0][0]
			?.value,
		id: isCombo ? itineraryId : booking?.bookingId,
		date: dayjs(booking.bookingResponse.inventoryLocalDate).format(
			'MMM Do, YYYY',
		),
		creationDate: dayjs(
			booking?.bookingResponse?.bookings[0]?.creationDateTime,
		).format('MMM Do, YYYY'),
		currency: booking?.bookingResponse?.pricePayableCurrencySymbol,
		bookings: booking?.bookingResponse?.bookings,
		totalPrice: booking?.bookingResponse?.pricePayable,
	};

	return (
		<div>
			<Border />
			<Wrapper>
				<LogoContainer>
					{/* @ts-expect-error TS(2739): Type '{ clickUrl: string; }' is missing the follow... Remove this comment to see the full error message */}
					<Logo clickUrl={'/'} />
				</LogoContainer>

				{/* main header info*/}
				<RowContainer>
					<ColumnContainer>
						<SubHeading>
							{strings.PAYMENT_PROOF_LEAD_GUEST}
						</SubHeading>
						<SubInfo>{paymentData.name}</SubInfo>
					</ColumnContainer>
					<RowContainerWidthMd>
						<div>
							<SubHeading>
								{strings.PAYMENT_PROOF_DATE}
							</SubHeading>
							<SubInfo>{paymentData.creationDate}</SubInfo>
						</div>
						<div>
							<SubHeading>
								{isCombo
									? strings.PAYMENT_PROOF_ITINERARY_ID
									: strings.PAYMENT_PROOF_BOOKING_ID}
							</SubHeading>
							<SubInfo>{`${isCombo ? 'H' : ''}${
								paymentData.id
							}`}</SubInfo>
						</div>
					</RowContainerWidthMd>
				</RowContainer>
				{/* Sub Headings */}
				<HeadingSpace>
					<RowContainer>
						<MainHeading>
							{strings.PAYMENT_PROOF_HEADING}
						</MainHeading>
						<MainHeading>{`Amount in ${paymentData.currency}`}</MainHeading>
					</RowContainer>
				</HeadingSpace>
				{/* divider */}
				<Divider />
				{paymentData.bookings?.map((bookingValue: any, idx: any) => {
					const {
						id,
						tourGroupName,
						tourName,
						inventoryLocalDate,
						guestNumbers,
						pricePayable,
					} = bookingValue;

					return (
						<div key={idx}>
							<RowContainer>
								<div>
									<BookingHeading>{`Booking ID ${id}`}</BookingHeading>
									<BookingInfo>{`Experience: ${tourGroupName}`}</BookingInfo>
									<BookingInfo>{`Option: ${tourName}`}</BookingInfo>
									<BookingInfo>{`Experience Date: ${dayjs(
										inventoryLocalDate,
									).format('MMM Do, YYYY')}`}</BookingInfo>
									<BookingInfoNoMargin>{`Participants: ${getParticipantsInfo(
										guestNumbers,
										paxTypes,
									)}`}</BookingInfoNoMargin>
								</div>
								<SelfAlignStart>
									<AmountText>{pricePayable}</AmountText>
								</SelfAlignStart>
							</RowContainer>
							<DashedDivider />
						</div>
					);
				})}
				<RowContainer>
					<TotalAmountText>
						{strings.PAYMENT_PROOF_TOTAL_AMOUNT_PAID}
					</TotalAmountText>
					<TotalAmountText>{paymentData.totalPrice}</TotalAmountText>
				</RowContainer>
				<ParagraphContainer>
					<ParagraphText>
						{`${strings.PAYMENT_PROOF_PAYMENT_RECIVED} ${paymentData.currency} ${paymentData.totalPrice}.`}
					</ParagraphText>
					<ParagraphTextWithSpacing>
						{strings.PAYMENT_PROOF_FOOTER_ONE}
					</ParagraphTextWithSpacing>
					<ParagraphTextWithSpacing>
						<BoldText>
							{strings.PAYMENT_PROOF_PLEASE_NOTE}{' '}
						</BoldText>
						{strings.PAYMENT_PROOF_FOOTER_TWO}
					</ParagraphTextWithSpacing>
				</ParagraphContainer>
				<FooterContainer>
					<ContactContainer>
						<ColumnAlignStart>
							<FooterLogo>
								{strings.PAYMENT_PROOF_HEADOUT}
							</FooterLogo>
							<FooterText>
								{strings.PAYMENT_PROOF_ADDRESS_LINE_ONE}
								<br />
								{strings.PAYMENT_PROOF_ADDRESS_LINE_TWO}
							</FooterText>
						</ColumnAlignStart>
						<VerticalDivider />
						<ColumnAlignStart>
							<FooterText>
								{strings.PAYMENT_PROOF_PHONE}
							</FooterText>
							<FooterText>
								{strings.PAYMENT_PROOF_EMAIL}
							</FooterText>
							<FooterText>
								{strings.PAYMENT_PROOF_WEBSITE}
							</FooterText>
						</ColumnAlignStart>
					</ContactContainer>
					<FooterPage>1/1</FooterPage>
				</FooterContainer>
			</Wrapper>
		</div>
	);
}

export const mapStateToProps = (state: any, ownProps: any) => {
	const id = getItineraryProductId(state, ownProps.secureItineraryId);
	const paxTypes = getAllPaxTypes(state);
	return {
		itineraryId: ownProps.itineraryId,
		booking: getBooking(state, id),
		paxTypes,
	};
};

export default withRouter(connect(mapStateToProps)(PaymentProofPage));
