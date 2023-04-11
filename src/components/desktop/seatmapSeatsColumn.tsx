import React from 'react';
import styled, { keyframes } from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import { getTotalPriceOfSeats } from 'Utils/breakupUtils';
import {
	getOrderedSeatSelection,
	getSeatSelectionInfo,
} from 'Utils/seatmapUtils';

import { HARRY_POTTER_CURSED_CHILD_TGID } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

import LSpan from '../common/localizedTags/localizedSpan';

import SeatmapSeatDetails from './seatmapSeatDetails';

const spinningAnimation = keyframes`
    0% {
    	transform: rotate(0deg);
    }
    
    100% {
    	transform: rotate(360deg);
    }
`;

const SpinningLoader = styled.div`
	border: 2.5px solid ${colors.GREY.E7};
	border-radius: 50%;
	border-top: 2.5px solid ${colors.PURPS};
	width: 2.5em;
	height: 2.5em;
	animation: ${spinningAnimation} 2s linear infinite;
`;

const StyledSeatmapSeatsColumn = styled.div`
	background-color: ${colors.GREY_DS.G7};

	.no-seats-wrapper span {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	}

	.seat-details-wrapper {
		width: calc(100% - 3.6rem);
		border-radius: 0.4rem;
		user-select: none;
		padding: 1.2em 0.8em;
		background-color: white;
		box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1),
			0px 2px 8px rgba(0, 0, 0, 0.1);
		display: inline-table;
		position: relative;
		margin-bottom: 1.8em;

		.seat-details {
			display: flex;
		}

		.seat-details-section {
			display: flex;
			flex-direction: column;
			flex: 1;
		}

		.start {
			justify-content: center;
			align-items: flex-start;
		}

		.end {
			justify-content: center;
			align-items: flex-end;
		}

		.seat-heading-wrapper {
			display: flex;
			margin-top: 0.4rem;
			align-items: center;

			.seat-color {
				margin-left: 0.8rem;
				border-radius: 50%;
				width: 1.2rem;
				height: 1.2rem;
				display: block;
			}
		}

		.seat-details-close {
			background: ${colors.GREY_DS.G6};
			padding: 0;
			display: flex;
			align-items: center;
			justify-content: center;
			position: absolute;
			width: 2.25em;
			height: 2.25em;
			border-radius: 3em;
			box-shadow: 0px 0px 15px rgba(0, 0, 0, 0.15);
			top: -1.25em;
			right: -1.25em;
			background-color: white;
			cursor: pointer;
			transition: all 0.2s ease;

			svg {
				display: inline-block;
				width: 0.75em;
				height: 0.75em;
				stroke: black;
				stroke-width: 2px;
				vertical-align: baseline !important;
			}

			&:hover {
				box-shadow: 0px 0px 15px rgba(0, 0, 0, 0.15);
			}
		}
	}

	.seat {
		color: ${colors.GREY_DS.G3};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
	}

	.seat-heading {
		color: ${colors.GREY_DS.G3};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	}

	.original-price {
		margin: 0 0.2rem 0.4rem 0;
		color: ${colors.GREY_DS.G4a};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}

	.seat-description {
		text-align: initial;

		.invalid-seat {
			color: ${colors.DS_WARNING_RED};
		}

		span {
			margin-top: 0.4rem;
			color: ${colors.GREY_DS.G3};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		}
	}

	.next-button {
		display: flex;
		justify-content: center;
		align-items: center;
		bottom: 0;
		width: ~'calc(100% - 2rem)';
		background-color: ${colors.CHARCOAL};
		margin: 1.6em;
		color: ${colors.WHITE};
		padding: 1.1rem 0 1.3rem;
		border-radius: 0.8rem;
		background: ${colors.GREY_DS.G5};
		text-transform: capitalize;
		transition: all 0.2s ease-out;

		span {
			font-size: 1.5em;
			line-height: 1.12;
			font-family: ${fonts.HALYARD.DISPLAY};
			font-weight: 600;
			color: white;
			letter-spacing: 0.03em;
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
		}

		&.selectable {
			background: ${colors.PURPS};
			opacity: 1;
			cursor: pointer;

			&:hover {
				background-color: ${colors.PURPS} !important;
				box-shadow: 0px 8px 15px rgba(128, 0, 255, 0.3);
			}
		}
	}
`;

const SelectedSeatsDescription = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	color: ${colors.GREY_DS.G3};
	margin-top: 0.4rem;
`;

type Props = {
	tgid: string | number;
	inventoryMap?: any;
	selectedSeats?: any[];
	currency?: string;
	onSeatRemoved?: (...args: any[]) => any;
	onNextClick?: (...args: any[]) => any;
	invalidBookableFromSelectedSeats?: any;
	nextButtonClicked?: boolean;
};

class SeatmapSeatsColumn extends React.Component<Props> {
	componentDidUpdate(prevProps: Props) {
		// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		if (prevProps.selectedSeats.length < this.props.selectedSeats.length) {
			(this as any).seatsWrapper.scrollTop = (
				this as any
			).seatsWrapper.scrollHeight;
		}
	}

	// @ts-expect-error TS(7006): Parameter 'seats' implicitly has an 'any' type.
	getSeats(seats, currency, onRemoveFunc) {
		const { invalidBookableFromSelectedSeats } = this.props;
		const orderedSeatSelection = getOrderedSeatSelection(
			seats,
			invalidBookableFromSelectedSeats,
		);
		return orderedSeatSelection
			.map((seat: any, _index: any) => {
				const seatCopy = Object.assign({}, seat);
				seatCopy.priceWithCurrency = `${currency}${seat.price}`;
				return seatCopy;
			})
			.map((seat: any, _index: any) => {
				const {
					id,
					seatSection,
					seatRow,
					seatNumber,
					priceWithCurrency,
					description,
					color,
					price,
					netPrice,
					originalPrice,
				} = seat;
				return (
					<SeatmapSeatDetails
						id={id}
						seat={seatNumber}
						section={seatSection}
						price={price}
						description={description}
						color={color}
						row={seatRow}
						key={id}
						currency={currency}
						netPrice={netPrice}
						priceWithCurrency={priceWithCurrency}
						seatInvalidityDetails={
							invalidBookableFromSelectedSeats &&
							invalidBookableFromSelectedSeats?.[id]
								? invalidBookableFromSelectedSeats?.[id]
								: null
						}
						onCloseClick={identity => onRemoveFunc(identity)}
						originalPrice={originalPrice}
					/>
				);
			});
	}

	render() {
		const {
			tgid,
			selectedSeats,
			currency,
			inventoryMap,
			onSeatRemoved,
			onNextClick,
			nextButtonClicked,
		} = this.props;

		const totalPrice = getTotalPriceOfSeats(selectedSeats, currency);
		let showText = strings.VPSM_YOUR_SEATS;
		if (!inventoryMap) {
			showText = strings.VPSM_LOADING_SEATS;
		} else if (Object.keys(inventoryMap).length === 0) {
			showText = strings.VPSM_SEAT_SOLD_OUT;
		} else {
			showText = getSeatSelectionInfo(selectedSeats);
		}
		return (
			<StyledSeatmapSeatsColumn
				className={`seats-column-wrapper ${
					totalPrice === '' ? '' : 'has-seats'
				}`}
			>
				<div className='no-seats-wrapper'>
					<LSpan>{showText}</LSpan>
					<SelectedSeatsDescription>
						{// @ts-expect-error TS(2532): Object is possibly 'undefined'.
							String(tgid) === HARRY_POTTER_CURSED_CHILD_TGID &&selectedSeats.length
								? strings.SELECTED_SEATS_DESCRIPTION
								: ''
						}
					</SelectedSeatsDescription>
				</div>
				<div
					className='seats-wrapper'
					ref={node => {
						(this as any).seatsWrapper = node;
					}}
				>
					{this.getSeats(selectedSeats, currency, onSeatRemoved)}
				</div>

				<div
					className={`next-button ${
						totalPrice === '' || nextButtonClicked
							? ''
							: 'selectable'
					}`}
					onClick={onNextClick}
				>
					{nextButtonClicked ? (
						<SpinningLoader />
					) : (
						<span>
							{totalPrice === '' ? '' : `${totalPrice} | `}{' '}
							{strings.CMN_NEXT.toLowerCase()}
						</span>
					)}
				</div>
			</StyledSeatmapSeatsColumn>
		);
	}
}

export default SeatmapSeatsColumn;
