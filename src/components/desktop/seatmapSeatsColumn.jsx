import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import SeatmapSeatDetails from './seatmapSeatDetails';
import { strings } from 'Constants/strings';
import LSpan from '../common/localizedTags/localizedSpan';
import { getTotalPriceOfSeats } from 'Utils/breakupUtils';
import {
	getOrderedSeatSelection,
	getSeatSelectionInfo,
} from 'Utils/seatmapUtils';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledSeatmapSeatsColumn = styled.div`
	background-color: ${colors.GREY_DS.G7};

	.no-seats-wrapper span {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	}

	.seat-details-wrapper {
		padding: 0.8rem;
		width: calc(100% - 3.6rem);
		border-radius: 0.4rem;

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
			width: 2rem;
			height: 2rem;
			top: -1rem;
			right: -1rem;
			box-shadow: none;
			padding: 0;
			display: flex;
			align-items: center;
			justify-content: center;

			svg {
				width: 0.667rem;
				height: 0.667rem;
				stroke: ${colors.GREY_DS.G2};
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

	.seat-description span {
		margin-top: 0.4rem;
		color: ${colors.GREY_DS.G3};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
	}

	.next-button {
		color: ${colors.WHITE};
		padding: 1.1rem 0 1.3rem;
		border-radius: 0.8rem;
		background: ${colors.GREY_DS.G5};
		text-transform: capitalize;

		span {
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
		}

		&.selectable {
			opacity: 1;
			cursor: pointer;

			&:hover {
				background-color: ${colors.PURPS} !important;
				box-shadow: 0px 8px 15px rgba(128, 0, 255, 0.3);
			}
		}
	}
`;

class SeatmapSeatsColumn extends React.Component {
	static propTypes = {
		inventoryMap: PropTypes.object,
		selectedSeats: PropTypes.array,
		currency: PropTypes.string,
		onSeatRemoved: PropTypes.func,
		onNextClick: PropTypes.func,
		invalidBookableFromSelectedSeats: PropTypes.object,
		nextButtonClicked: PropTypes.bool,
	};

	componentDidUpdate(prevProps) {
		if (prevProps.selectedSeats.length < this.props.selectedSeats.length) {
			this.seatsWrapper.scrollTop = this.seatsWrapper.scrollHeight;
		}
	}

	getSeats(seats, currency, onRemoveFunc) {
		const { invalidBookableFromSelectedSeats } = this.props;
		const orderedSeatSelection = getOrderedSeatSelection(
			seats,
			invalidBookableFromSelectedSeats,
		);
		return orderedSeatSelection
			.map((seat, _index) => {
				const seatCopy = Object.assign({}, seat);
				seatCopy.priceWithCurrency = `${currency}${seat.price}`;
				return seatCopy;
			})
			.map((seat, _index) => {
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
							invalidBookableFromSelectedSeats.get(id)
								? invalidBookableFromSelectedSeats.get(id)
								: null
						}
						onCloseClick={identity => onRemoveFunc(identity)}
					/>
				);
			});
	}

	render() {
		const {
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
				</div>
				<div
					className='seats-wrapper'
					ref={node => {
						this.seatsWrapper = node;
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
						<div className='spinning-loader' />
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
