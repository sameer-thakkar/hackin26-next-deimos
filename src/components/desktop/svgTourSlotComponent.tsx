import React from 'react';
import styled, { css } from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import { BoltIconSvg } from 'Assets/svg/desktop/bookingPage';
import { TickSvg } from 'Assets/svg/selectScreen';

import { trackBookingFlowCTAClick, trackEvent } from 'Utils/analytics';
import {
	checkIfArabianGrandPrixProduct,
	getAnalyticsFlowType,
} from 'Utils/bookingFlowUtils';
import { formatPrice } from 'Utils/gen';
import { getPriceTag } from 'Utils/pricingUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { AVAILABILITY_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { EN } from 'Static/labels/english';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import Button from '../common/button';
import LSpan from '../common/localizedTags/localizedSpan';

const SvgToursSlotWrapper = styled.div`
	margin-bottom: 0;
	border-bottom: solid 1px #eeeff2;
	border-radius: 2px;
	cursor: pointer;

	&.highlighted {
		.svg-tours-item-content {
			background-color: ${colors.GREY.FLOATING};

			.select-cta {
				.button-wrapper {
					.core-button {
						color: ${colors.PURPS};
						background: ${colors.PURPS_LEVEL[10]};
						border-color: ${colors.PURPS_LEVEL[10]};
					}
				}
			}
		}
	}

	&.is-unavailable {
		opacity: 0.5;
		cursor: auto;

		.name span,
		.final-price,
		.original-price {
			color: ${colors.GREY_DS.G4a};
		}

		.seats-left,
		.discount {
			display: none;
		}

		.core-button {
			color: ${colors.GREY_DS.G4a} !important;
			border-color: ${colors.GREY['9F']} !important;
			background-color: ${colors.WHITE} !important;
			cursor: auto !important;
		}
	}
`;

const SvgTourItemContent = styled.div<{
	$isSelected?: boolean;
	$isArabianGrandPrixProduct?: boolean;
}>`
	display: flex;
	align-items: center;
	justify-content: space-between;
	height: 10.4em;
	min-width: 61.2rem;
	background: ${colors.WHITE};
	padding: 2.4rem 1.6rem 1.6rem;

	.name,
	.price,
	.seats-left,
	.select-cta {
		flex: none;
	}

	.name {
		width: 14em;
		margin-right: 3.2em;

		span {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
			color: ${colors.GREY_DS.G2};
		}
	}

	.price {
		margin-right: 2rem;

		.tour-card-price-wrapper {
			padding: 0;

			.final-price {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
			}

			.original-price {
				position: relative;
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
				color: ${colors.GREY_DS.G4};
				text-decoration: line-through;
			}

			.discount {
				border-radius: 0.2rem;
				flex-shrink: 0; // To avoid discount text breaking
				background: ${colors.SOOTHING_GREEN};
				padding: 0.2rem 0.4rem;
				border: none;
				margin-top: 0.4rem;

				span {
					${getFontDetailsByLabel(TYPE_LABELS.MISC_BADGE_SMALL)};
					color: ${colors.GREEN_3};
					display: block;
					height: 1.2rem;
				}
			}
		}
	}

	.seats-left {
		margin-top: 0.8rem;

		span {
			${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_HEAVY)};
		}

		svg {
			width: 1.2rem;
			height: 1.2rem;
			margin-right: 0.4rem;
			display: inline;
		}
	}

	.select-cta {
		.button-wrapper {
			display: flex;
			align-items: center;

			.core-button {
				color: ${colors.PURPS};
				background: ${colors.WHITE};
				border: 1px solid ${colors.PURPS};
				border-radius: 0.4rem;
				box-shadow: none;
				height: 4.4rem;
				padding: 1.1rem 2.3rem 1.3rem;
				text-transform: capitalize;
				min-width: 11.4rem;

				span {
					${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
				}
			}

			.tick-svg {
				width: 1.6rem;
				height: 1.6rem;
				margin-right: 0.8rem;
				display: ${({ $isSelected }) =>
					$isSelected ? 'initial' : 'none'};
				transform: translateY(-1.5px);

				path {
					stroke: ${colors.PURPS};
				}
			}
		}

		&.sold-out {
			.button-wrapper {
				.core-button,
				.core-button:hover {
					color: ${colors.GREY_DS.G4a};
					border-color: ${colors.GREY['9F']};
					background: ${colors.WHITE};
				}
			}
		}
	}

	.name-and-seats-left-wrapper {
		display: flex;
		flex-direction: column;
	}

	.price-and-cta-wrapper {
		display: flex;
		align-items: center;
	}

	.discount-original-price-wrapper {
		display: flex;
		align-items: center;

		.original-price {
			margin-left: 0.8rem;
		}
	}

	.tour-card-price-details {
		justify-content: end;
	}

	${({ $isArabianGrandPrixProduct }) =>
		$isArabianGrandPrixProduct &&
		css`
			min-width: 52rem;
		`};
`;

type Props = {
	tourGroupId?: string;
	tour?: any;
	inventory?: any;
	isAvailable: boolean;
	tourId: string;
	variantId: string;
	nextAvailable?: any;
	currency: any;
	onTourItemClick: (...args: any[]) => any;
	isHighlighted: boolean;
	onTourHover: (...args: any[]) => any;
	pricing: any;
	mbName: string;
	isSelected?: boolean;
};

export default class SvgTourSlotComponent extends React.Component<Props> {
	onClick = () => {
		const {
			tourGroupId,
			pricing,
			mbName,
			tour,
			inventory,
			// @ts-expect-error TS(2339): Property 'priceProfileMap' does not exist on type ... Remove this comment to see the full error message
			priceProfileMap,
			currency,
		} = this.props;
		const priceTagObject = getPriceTag(
			inventory,
			priceProfileMap,
			// @ts-expect-error TS(2554): Expected 2 arguments, but got 3.
			currency,
		);
		trackBookingFlowCTAClick({
			label: EN.NEXT,
			tgid: tourGroupId,
			// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'null | un... Remove this comment to see the full error message
			flowType: getAnalyticsFlowType(pricing),
			[ANALYTICS_PROPERTIES.MB_NAME]:
				mbName === 'Headout' ? null : mbName,
		});
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEATMAP.SEAT_SELECTED,
			[ANALYTICS_PROPERTIES.TGID]: Number(tourGroupId),
			// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(pricing),
			[ANALYTICS_PROPERTIES.MB_NAME]:
				mbName === 'Headout' ? null : mbName,
			[ANALYTICS_PROPERTIES.SEAT.SECTION]: tour.variantName,
			// @ts-expect-error TS(2531): Object is possibly 'null'.
			[ANALYTICS_PROPERTIES.SEAT.PRICE]: priceTagObject.price,
		});
		this.props.onTourItemClick(this.props.tourId, this.props.variantId);
	};

	getNextAvailableText = (nextAvailable: any) =>
		nextAvailable &&
		nextAvailable.nextAvailableDate &&
		nextAvailable.nextAvailableTime ? (
			<div className='next-available' style={{ height: '3em' }}>
				<div className='text-copy'>
					<LSpan>{strings.VPVI_NEXT_AVAIL}</LSpan>
				</div>
				<div className='exact-time'>
					<LSpan>
						{`${nextAvailable.nextAvailableDate} ${nextAvailable.nextAvailableTime}`}
					</LSpan>
				</div>
			</div>
		) : null;

	getTourPriceWrapper = () => {
		const { inventory, currency } = this.props;
		// @ts-expect-error TS(2339): Property 'price' does not exist on type '{ price: ... Remove this comment to see the full error message
		const { price, originalPrice, discount, discountInPercent } =
			getPriceTag(inventory, currency);

		return (
			<div className='tour-card-price-wrapper'>
				<div className='tour-card-price-details'>
					<div className='final-price'>
						{formatPrice(price, currency, true, 6)}
					</div>
				</div>
				<div className='discount-original-price-wrapper'>
					{discount && discount >= 3 ? (
						<div className='discount'>
							<span>
								{strings.formatString(
									strings.VPPI_DISCOUNT,
									discountInPercent.toFixed(),
								)}
							</span>
						</div>
					) : null}
					{originalPrice > price ? (
						<div className='original-price'>
							{formatPrice(originalPrice, currency, true, 6)}
						</div>
					) : null}
				</div>
			</div>
		);
	};

	render() {
		const {
			tour,
			isAvailable,
			inventory,
			isHighlighted,
			tourId,
			tourGroupId,
			onTourHover,
			isSelected = false,
		} = this.props;
		const { variantName: name } = tour;
		let remaining;
		let availability;
		if (inventory) {
			remaining = inventory?.paxAvailability?.reduce(
				(accSum: any, paxGroup: any) => paxGroup?.remaining + accSum,
				0,
			);
			availability = inventory?.paxAvailability?.[0]?.availability;
		}

		return (
			<SvgToursSlotWrapper
				className={[
					'svg-tours-slot-wrapper',
					isAvailable ? 'is-available' : 'is-unavailable',
					isHighlighted ? 'highlighted' : '',
				]
					.filter(x => !!x)
					.join(' ')}
				// @ts-expect-error TS(2769): No overload matches this call.
				onClick={isAvailable ? this.onClick : null}
				onMouseEnter={() => onTourHover(tourId)}
			>
				<SvgTourItemContent
					className='svg-tours-item-content'
					$isArabianGrandPrixProduct={checkIfArabianGrandPrixProduct(
						tourGroupId,
					)}
					$isSelected={isSelected}
				>
					<div className='name-and-seats-left-wrapper'>
						<div className='name'>
							<span>{name}</span>
						</div>
						<div className='seats-left'>
							{isAvailable &&
							remaining < 10 &&
							remaining > 0 &&
							availability === AVAILABILITY_TYPE.LIMITED ? (
								<LSpan>
									<BoltIconSvg />
									{remaining === 1
										? strings.VPVI_TICKET_LEFT
										: strings.formatString(
												strings.VPVI_TICKETS_LEFT,
												remaining,
										  )}
								</LSpan>
							) : null}
						</div>
					</div>
					<div className='price-and-cta-wrapper'>
						<div className='price'>
							{inventory ? this.getTourPriceWrapper() : null}
						</div>
						<div
							className={`select-cta ${
								!isAvailable ? 'sold-out' : ''
							}`}
						>
							<div className='button-wrapper'>
								<Button styleClassName='tour-select-button'>
									<TickSvg className='tick-svg' />
									{isSelected
										? strings.SELECTED
										: isAvailable
										? strings.CMN_SELECT.toLowerCase()
										: strings.SOLD_OUT}
								</Button>
							</div>
						</div>
					</div>
				</SvgTourItemContent>
			</SvgToursSlotWrapper>
		);
	}
}
