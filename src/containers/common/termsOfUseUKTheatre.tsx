import { useEffect, useMemo } from 'react';

import { useAppDispatch } from 'Hooks/useAppDispatch';

import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';

import { StyledTermsList, StyledTermsSectionTitle } from './termsOfUsePage';

type TTermsOfUseElementsProps = {
	onMountDispatch?: (...args: any[]) => any;
};

const TermsOfUseElements = (props: TTermsOfUseElementsProps) => {
	useEffect(() => {
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		props.onMountDispatch();
	}, []);

	return (
		<div className='core-column-container core-content-container-pad core-container-content-pad-mobile terms-page'>
			<h1 className='compliance-page-heading-1'>
				Headout UK Theatre Terms & Conditions
			</h1>
			<p>
				<b>Last Updated:</b> 13th December 2023
			</p>
			<p>
				These Terms of Use will be effective from the Last Updated date
				mentioned above ("Terms of Use").
			</p>

			<StyledTermsList>
				<li>
					<StyledTermsSectionTitle>
						DEFINITIONS AND INTERPRETATION
					</StyledTermsSectionTitle>
					<ol>
						<li>
							“Event” means an entertainment event including,
							without limitation, a concert, exhibition, sports,
							theatrical and/or music event to be held at a Venue
							in respect of which We have the right to sell You
							Tickets.
						</li>
						<li>
							“Tickets” means tickets or other types of evidence
							(including electronic tickets) for an Event sold by
							Us to You on behalf of the organisation responsible
							for the Event for the right to occupy space at or to
							attend an Event.
						</li>
						<li>
							“Venue” means any facilities or locations of any
							nature where the Event is being held.
						</li>
						<li>
							"We” means Headout UK Limited. “Us” and “Our” shall
							be read accordingly.
						</li>
						<li>
							“You” means you or anybody who in Our reasonable
							opinion is acting with your authority or permission.
							“Your” shall be read accordingly.
						</li>
						<li>
							“Promoter” means the person firm or company staging
							the Event if different from Us and the Venue
						</li>
						<li>
							“Group” means group organisers, charities, travel
							and coach companies or other organisations that We
							have agreed to sell to knowing that the Tickets are
							intended for resale.
						</li>
					</ol>
				</li>

				<li>
					<StyledTermsSectionTitle>
						INCORPORATION
					</StyledTermsSectionTitle>

					<ol>
						<li>
							We are a member of the Society of Ticket Agents and
							Retailers (‘STAR’) and these Terms and Conditions
							are an adoption of STAR’s model terms and
							conditions. These Terms and Conditions incorporate
							and should be read in accordance with the Venue
							and/or Promoter terms, conditions and regulations,
							copies of which are available upon request from the
							Venue. In the event of any inconsistency between the
							terms in relation to Venue or Promoter requirements,
							those of the Promoter shall prevail
						</li>
						<li>
							If no Promoter, those of the Venue shall prevail.
							These Terms and Conditions are an extension of
							STAR’s Code of Practice which is available from STAR
							(<a href='www.star.org.uk'>www.star.org.uk</a>).
						</li>
					</ol>
				</li>

				<li>
					<StyledTermsSectionTitle>TICKETS</StyledTermsSectionTitle>

					<ol>
						<li>
							All Tickets are sold subject to availability and to
							these Terms and Conditions. These Terms and
							Conditions should be read carefully prior to
							purchase and any queries relating to them should be
							raised with us prior to purchase, as purchase of
							Tickets constitutes acceptance of these Terms and
							Conditions A valid Ticket must be produced to get
							into an Event. Removing any part of, altering or
							defacing the Ticket may invalidate Your Ticket.
						</li>
						<li>
							It is Your responsibility to check Your Tickets as
							if you have made a mistake it cannot always be
							rectified after purchase. Please check your Tickets
							on receipt carefully and contact us immediately if
							there is a mistake.
						</li>
						<li>
							We will not be responsible for any Ticket that is
							lost, stolen or destroyed. It is not always possible
							to issue duplicate tickets. For example for
							non-seated events where there is a possibility of
							both the original and duplicate tickets being used,
							compromising the licensed capacity of the venue.
						</li>
						<li>
							Duplicates may therefore be issued at the discretion
							of the Promoter or the Venue acting reasonably. If
							duplicates are being issued, a reasonable
							administration charge may be levied. We and the
							Promoter reserve the right to provide alternative
							seats at an Event to those specified on the Ticket
							if the staging of the Event reasonably requires,
							provided they are of no less value to that stated on
							the Ticket.
						</li>
						<li>
							Where a concession is claimed, proof of identity and
							concession entitlement (for example of age or
							student status) may be required.
						</li>
						<li>
							Ownership or possession of a Ticket does not confer
							any rights (by implication or otherwise) on You to
							use, alter, copy or otherwise deal with any of the
							symbols, trade marks, logos and/or intellectual
							property appearing on the Ticket.
						</li>
					</ol>
				</li>

				<li>
					<StyledTermsSectionTitle>
						PRICE AND PAYMENT
					</StyledTermsSectionTitle>
					<ol>
						<li>
							The price of the Ticket shall be the price set at
							the time We accept Your order. All prices set are
							inclusive of any applicable taxes but exclusive of
							any booking fee and collection or delivery fee.
						</li>
						<li>
							No order will be accepted until We have received
							full payment.
						</li>
						<li>
							Other requirements regarding the need for clear and
							transparent pricing information to be supplied at
							the time of sale, including booking fees, are
							covered in the STAR Code of Practice.
						</li>
					</ol>
				</li>
				<li>
					<StyledTermsSectionTitle>DELIVERY</StyledTermsSectionTitle>
					<ol>
						<li>
							Tickets will only be delivered to email address
							entered at the time of booking.
						</li>
						<li>
							If You have not received Your Tickets from Us 72
							hours prior to the Event, please contact Us. We
							reserve the right to make Tickets available for
							collection at the Venue box office.
						</li>
						<li>
							You will be notified by telephone, email or in
							writing of the arrangements for collection (using
							the details provided at the time of ordering) if
							this becomes necessary.
						</li>
						<li>
							Where there is not enough time to deliver Tickets,
							You will be told at the point of purchase the
							arrangements for collection of Your tickets.
						</li>
						<li>
							If You are collecting Your Tickets from the Venue
							box office, You must have Your acknowledgement of
							order and the credit/debit card used to make the
							order with You.
						</li>
						<li>
							You will be able to collect Your Tickets within 2
							hours prior to the start of the Event.
						</li>
					</ol>
				</li>
				<li>
					<StyledTermsSectionTitle>
						CHANGES TO EVENT
					</StyledTermsSectionTitle>
					<ol>
						<li>
							The organiser of the Event and/or the Venue reserves
							the right to make alterations to the published Event
							programme where reasonably necessary.
						</li>
					</ol>
				</li>
				<li>
					<StyledTermsSectionTitle>
						REFUNDS/EXCHANGES
					</StyledTermsSectionTitle>
					<ol>
						<li>
							Except where We offer an applicable Ticket exchange
							or resale facility, Tickets cannot be exchanged or
							refunded after purchase unless the performance is
							cancelled or rescheduled (subject to below) or where
							there is a material change to the programme of
							Event. Where an Event is cancelled or rescheduled
							(subject to below) by the Venue or Promoter, where
							an Event is cancelled or rescheduled due to
							circumstances beyond Our control, or where there is
							a material change to the programme of the Event, You
							will be entitled to claim a refund from Us in
							accordance with this clause.
						</li>
						<li>
							A ‘material’ change is a change which, in Our
							reasonable opinion, makes the Event materially
							different to the Event that purchasers of the
							Ticket, taken generally, could reasonably expect.
							The use of understudies in a theatre performance
							shall not be a material change.
						</li>
						<li>
							Where an outdoor Event is cancelled or curtailed due
							to circumstances beyond Our control, We shall not be
							liable to make any refund or pay any compensation
							beyond the refunds that may be payable under the
							Venue’s or Promoter’s rules.
						</li>
						<li>
							Where such a refund is sought You must bring this to
							Our attention as soon as possible upon becoming
							aware of such change, cancellation or where the
							Event has been rescheduled, prior to the rescheduled
							Event. The refund for Tickets equals at least the
							face value price paid or, if the face value has been
							reduced by the organiser, the discounted face value
							price paid in accordance with the STAR Code of
							Practice. In order to claim Your refund, please
							apply in writing to Your point of purchase,
							enclosing Your complete unused Tickets, if received,
							promptly (e.g. within 3 months from the date of the
							Event). Refunds shall only be made to the person who
							purchased the Tickets and, when possible, be made
							using the same method as was used to purchase the
							Tickets except, at Our discretion, where payment was
							made by cash.
						</li>
						<li>
							These Terms and Conditions do not and shall not
							affect your statutory rights as a consumer. For
							further information about your statutory rights
							contact Citizens Advice, Consumer Direct, or the
							Department for Business Innovation and Skills
						</li>
					</ol>
				</li>
				<li>
					<StyledTermsSectionTitle>LIABILITY</StyledTermsSectionTitle>
					<ol>
						<li>
							Personal arrangements including travel,
							accommodation or hospitality relating to the Event
							which have been arranged by You are at your own
							risk. Liability for the cancellation or rescheduling
							of an Event, or for material changes to an Event,
							will be limited to the refund as set forth in
							Section 7. Neither We nor the Venue nor the Promoter
							will be responsible for any loss, theft or damage of
							Your personal belongings, other than caused as a
							result of Our negligence or that of the Venue or the
							Promoter or other breach of statutory duty.
						</li>
					</ol>
				</li>
				<li>
					<StyledTermsSectionTitle>
						CANCELLED/RE SCHEDULED EVENTS
					</StyledTermsSectionTitle>

					<ol>
						<li>
							It is Your responsibility to ascertain whether an
							Event has been cancelled or re-scheduled and the
							date and time of any re-scheduled Event. Where an
							Event is cancelled or re-scheduled, We will use Our
							reasonable endeavours to notify You using the
							details You provided Us with at the time of
							ordering. We do not guarantee that You will be
							informed of such cancellation before the date of the
							Event.
						</li>
						<li>
							It is Your responsibility to inform Us of any change
							to the contact address, telephone number or email
							address You provide Us with at the time of ordering.
						</li>
						<li>
							For football matches, no guarantees can be given
							that the Event will take place at a particular time
							or on a particular date. We, the Venue and the
							Promoter reserve the right to reschedule any such
							Event-without notice and without any liability
							whatsoever.
						</li>
					</ol>
				</li>
				<li>
					<StyledTermsSectionTitle>
						VOID TICKETS
					</StyledTermsSectionTitle>

					<ol>
						<li>
							Any Ticket obtained in breach of these Terms and
							Conditions shall be void and all, rights conferred
							or evidenced by such Ticket shall be void.
						</li>
						<li>
							Any person seeking to use such a void Ticket in
							order to gain or provide entry to an Event may be
							considered to be a trespasser and may be liable to
							be ejected and liable to legal action. Void Tickets
							are non-refundable.
						</li>
					</ol>
				</li>
				<li>
					<StyledTermsSectionTitle>
						RESTRICTIONS ON THE PURCHASE OF TICKETS
					</StyledTermsSectionTitle>

					<ol>
						<li>
							Tickets may be restricted to a maximum number. Any
							such restriction shall be notified to You at the
							time You book the Tickets. We reserve the right to
							cancel Tickets purchased in excess of this number
							and without the Agent’s agreement, without prior
							notice unless the purchase of an excess was due to
							Our error.
						</li>
					</ol>
				</li>
				<li>
					<StyledTermsSectionTitle>
						CONDITIONS OF ADMISSION
					</StyledTermsSectionTitle>
					<ol>
						<li>
							The management of the Venue reserves the right to
							refuse Ticket holders admission to the Venue in
							reasonable circumstances including for health and
							safety, licensing reasons or where a Ticket is void.
						</li>
						<li>
							The management of the Venue also reserves the right
							to request that Ticket holders leave the Venue at
							any point on reasonable grounds and may take any
							appropriate action to enforce this right.
						</li>
						<li>
							By way of example, the Venue may remove a Ticket
							holder who:
							<ol>
								<li>
									has behaved in the Venue in a manner which,
									in the reasonable opinion of the Venue has,
									or is likely to affect the enjoyment of
									other visitors; or
								</li>
								<li>
									uses threatening, abusive or insulting words
									or behaviour or in any way provokes or
									behaves in a manner which may provoke a
									breach of the peace; or
								</li>
								<li>
									in the reasonable opinion of the Venue is
									acting under the influence of alcohol or
									drugs; or
								</li>
								<li>
									fails, when required, to produce proof of
									identity or age.
								</li>
							</ol>
						</li>
						<li>
							You must comply with instructions and directions
							given by Venue staff and stewards. No refunds will
							be given to Ticket holders who are refused entry or
							ejected due to their own behaviour as suggested in,
							but not limited to, the examples above.
						</li>
					</ol>
				</li>

				<li>
					<StyledTermsSectionTitle>
						RESTRICTIONS AND PROHIBITIONS
					</StyledTermsSectionTitle>
					<ol>
						<li>
							The use of equipment for recording or transmitting
							(by digital or other means) any audio, visual or
							audio-visual material or any information or data
							inside any Venue is strictly forbidden.
						</li>
						<li>
							Unauthorised recordings, tapes, films or similar
							items may be confiscated and destroyed. Any
							recording made of an Event in breach of these
							conditions shall belong to the Promoter.
						</li>
						<li>
							The Promoter and Venue will not be liable for any
							loss, theft or damage to confiscated items. By
							attending an Event, Ticket holders consent to
							filming and sound recording of themselves as members
							of the audience.
						</li>
						<li>
							The Promoter may use such films and recordings
							(including any copies) without payment. Ticket
							holders shall not bring into the Venue or display or
							distribute (whether for free or not) at the Event
							any sponsorship, promotional or marketing
							material’s.
						</li>
						<li>
							Mobile telephones and messaging equipment must be
							switched off during the Event. Alcohol may only be
							consumed in public bars and other authorised areas.
						</li>
						<li>
							The following are not permitted within any Venue:
							<ol>
								<li>
									animals (with the exception of guide dogs);
								</li>
								<li>laser pens</li>
								<li>
									your own food and drink (unless permitted by
									the Venue);
								</li>
								<li>
									bottles, cans or glass containers (unless
									permitted by the Venue);
								</li>
								<li>
									any item which may be interpreted as a
									potential weapon including sharp or pointed
									objects (e.g. knives); and
								</li>
								<li>illegal substances.</li>
							</ol>
						</li>
						<li>
							The management of the Venue reserves the right to
							conduct security searches from time to time and
							confiscate any item which, in the reasonable opinion
							of the management of the Venue, may cause danger or
							disruption to other members of the audience or the
							Event or is one of the items not permitted in the
							Venue as listed above.
						</li>
						<li>
							Every effort shall be made to admit latecomers to
							Events at a suitable break in the Event, which may
							be the interval, but late admission cannot be
							guaranteed. Ticket holders may only leave and
							re-enter the Venue during an Event at the discretion
							of the management of the Venue.
						</li>
						<li>
							Otherwise, there will be no re-admission or
							pass-outs of any kind. The obstruction of gangways,
							access-ways, exits, entrances or staircases,
							congregating in nondesignated areas or seeking entry
							to stands or seats for which You do not hold a
							Ticket is strictly forbidden.
						</li>
					</ol>
				</li>

				<li>
					<StyledTermsSectionTitle>
						HEALTH AND SAFETY
					</StyledTermsSectionTitle>
					<ol>
						<li>
							Ticket holders must comply with all relevant
							statutes, safety announcements and Venue regulations
							whilst attending the Event. If Ticket holders have
							any special requirements or concerns about any
							special effects which may be featured at the Event,
							prior notice should be provided when ordering
							Tickets. Special effects may include, without
							limitation, sound, audio visual, pyrotechnic effects
							or lighting effects.
						</li>
					</ol>
				</li>

				<li>
					<StyledTermsSectionTitle>
						GOVERNING LAW AND JURISDICTION
					</StyledTermsSectionTitle>
					<ol>
						<li>
							These Terms and Conditions shall be governed by and
							construed in all respects in accordance with English
							law and the parties agree to submit to the exclusive
							jurisdiction of the English courts.
						</li>
					</ol>
				</li>

				<li>
					<StyledTermsSectionTitle>
						DISPUTE RESOLUTION
					</StyledTermsSectionTitle>
					<ol>
						<li>
							If any dispute arises out of these Terms and
							Conditions, We will attempt to settle it. To this
							end We shall use Our reasonable endeavours to
							consult or negotiate in good faith, and attempt to
							reach a just and equitable settlement satisfactory
							to both parties.
						</li>
						<li>
							Although this does not restrict your rights to
							pursue court proceedings, if we are unable to settle
							any dispute by negotiation and you are not satisfied
							with our final response, you may attempt to settle
							it through Alternative Dispute Resolution and can
							contact The Society of Ticket Agents and Retailers
							(STAR). We are members of STAR and they provide a
							free and approved dispute resolution service for
							customers of STAR members.
						</li>
						<li>
							To register a dispute through STAR, you should visit{' '}
							<a href='https://www.star.org.uk/dispute-resolution/'>
								https://www.star.org.uk/dispute-resolution/
							</a>{' '}
							and follow the steps there and complete the relevant
							form. If you would prefer to write to them, their
							address is:
							<br />
							Society of Ticket Agents and Retailers (STAR)
							<br /> Blake House
							<br /> 18 Blake Street
							<br /> YORK
							<br /> YO1 8QG
						</li>
					</ol>
				</li>

				<li>
					<StyledTermsSectionTitle>
						PRIVACY AND DATA PROTECTION
					</StyledTermsSectionTitle>
					<ol>
						<li>
							Please refer our privacy policy by clicking{' '}
							<a href='https://www.headout.com/privacy-policy/'>
								here
							</a>
							.
						</li>
					</ol>
				</li>

				<li>
					<StyledTermsSectionTitle>WAIVER</StyledTermsSectionTitle>
					<ol>
						<li>
							If We delay or fail to enforce any of these Terms
							and Conditions It shall not mean that We have waived
							our right to do so.
						</li>
					</ol>
				</li>

				<li>
					<StyledTermsSectionTitle>
						ASSIGNMENT
					</StyledTermsSectionTitle>
					<ol>
						<li>
							We shall be entitled to assign any of Our rights and
							obligations under these Terms and Conditions
							provided that Your rights are not adversely
							affected.
						</li>
					</ol>
				</li>

				<li>
					<StyledTermsSectionTitle>
						SEVERABILITY
					</StyledTermsSectionTitle>
					<ol>
						<li>
							If it is found by a Court that any of these Terms
							and Conditions for any reason cannot be enforced,
							this shall not prevent the other provisions from
							continuing to apply.
						</li>
					</ol>
				</li>

				<li>
					<StyledTermsSectionTitle>
						THIRD PARTIES
					</StyledTermsSectionTitle>
					<ol>
						<li>
							Any person, other than the Venue or Promoter, not a
							party to these Terms and Conditions shall have no
							rights under the Contracts (Rights of Third Parties)
							Act 1999 to enforce any term of these Terms and
							Conditions. The Act can give rights under some
							contracts to third parties who are not parties to
							those contracts but in this case only We, the Venue,
							the Promoter and You (or your assignees permitted
							hereby) have rights and obligations under this
							contract.
						</li>
					</ol>
				</li>

				<li>
					<StyledTermsSectionTitle>
						FORCE MAJEURE
					</StyledTermsSectionTitle>
					<ol>
						<li>
							For the purposes of these Terms and Conditions,
							“Force Majeure” means any cause beyond Our control
							including, without limitation, act of God, war,
							insurrection, riot, civil disturbances, acts of
							terrorism, fire, explosion, flood, theft of
							essential equipment, malicious damage, strike, lock
							out, weather, third party injunction, national
							defence requirements, acts or regulations of
							national or local governments. We will not be liable
							to You for failure to perform any obligation under
							these Terms and Conditions to the extent that the
							failure is caused by Force Majeure. This Clause does
							not affect the terms of Clause 7.
						</li>
					</ol>
				</li>

				<li>
					<StyledTermsSectionTitle>
						AMENDMENTS AND VARIATIONS
					</StyledTermsSectionTitle>
					<ol>
						<li>
							We intend to rely on the written terms set out here
							in this document as well as the written terms and
							conditions of the Venue and the Promoter. You should
							read the terms and conditions carefully before
							entering into the contract to ensure that they
							contain everything that You consider has been
							agreed. If they do not then you should speak to any
							member of staff. After the contract has been made,
							these Terms and Conditions cannot be varied or
							amended in any respect unless both You and We agree
							and it is preferable that this is in writing.
						</li>
					</ol>
				</li>

				<li>
					<StyledTermsSectionTitle>
						NO PARTNERSHIP OR AGENCY
					</StyledTermsSectionTitle>
					<ol>
						<li>
							Nothing in these Terms and Conditions and no action
							taken by You or Us under these Terms and Conditions
							shall create, or be deemed to create, a partnership,
							joint venture or establish a relationship of
							principal and agent or any other relationship
							between You and Us beyond the relationship created
							under these Terms and Conditions.
						</li>
					</ol>
				</li>
				<li>
					<StyledTermsSectionTitle>
						ENTIRE AGREEMENT
					</StyledTermsSectionTitle>
					<ol>
						<li>
							These Terms and Conditions, and the terms and
							conditions of the Venue and the Promoter and any
							specially agreed terms constitute the entire
							agreement between the parties in connection to, its
							subject matter and supersede any previous terms and
							conditions, agreement or arrangement between the
							parties.
						</li>
						<li>
							Each of the parties agrees that it has not entered
							into these Terms and Conditions in reliance on, and
							shall have no remedy in respect of, any statement,
							representation, covenant, warranty, undertaking or
							indemnity (whether negligently or innocently made)
							by any person (whether party to these Terms of
							Conditions or not) other than as expressly set out
							in these Terms and Conditions.
						</li>
						<li>
							Nothing in this clause shall operate to limit or
							exclude any liability for fraud.
						</li>
					</ol>
				</li>
			</StyledTermsList>
		</div>
	);
};

const mapDispatchToProps = (dispatch: any) => ({
	onMountDispatch() {
		dispatch(changePage(PAGE_TYPE.TERMS_OF_USE));
	},
});

const createTermsOfUsePage = (Inner: any) => {
	const ConnectedTermsOfUsePage = (ownProps: any) => {
		const dispatch = useAppDispatch();
		const dispatchProps = useMemo(
			() => mapDispatchToProps(dispatch),
			// eslint-disable-next-line react-hooks/exhaustive-deps
			[dispatch],
		);
		return <Inner {...ownProps} {...dispatchProps} />;
	};
	return ConnectedTermsOfUsePage;
};

const TermsOfUseUKTheatre = createTermsOfUsePage(TermsOfUseElements);

export default TermsOfUseUKTheatre;
