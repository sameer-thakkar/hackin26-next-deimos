import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';
import { COLORS } from '@headout/fresh-aer';

import { hpPartTwoTime } from 'Components/common/customHarryPotter';

import { CrossSvg } from 'Assets/svg/product';

import { trackMwebDrawer } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import dayjs, { format, localDateTimetoJSDate } from 'Utils/dateUtils';
import { getOrderedSeatSelection } from 'Utils/seatmapUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { HARRY_POTTER_CURSED_CHILD_TGID } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import Conditional from '../common/conditional';
import LSpan from '../common/localizedTags/localizedSpan';

import SeatmapSeatDetails from './seatmapSeatDetails';

const SeatsOverlayWrapper = styled.div`
	.bottom-bar {
		height: 7.2rem;
		border-top: 1px solid ${COLORS.GRAY.G6};
		.seats-view-toggle {
			padding: 1.6rem 2.4rem;
		}

		.num-seats-wrapper {
			.num-seats {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
			}
		}

		.details-toggle {
			margin-top: 0.4rem;

			.details {
				color: ${colors.CANDY_1};
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			}
		}

		.next-button {
			margin: 1.4rem 2.4rem 1.4rem 0;
			border-radius: 0.8rem;
			padding: 1.1rem 6.1rem 1.3rem;
			max-width: 16rem;
			display: flex;
			justify-content: center;
			box-shadow: 0px 8px 15px rgba(128, 0, 255, 0.3);

			span {
				color: ${colors.WHITE};
				text-transform: capitalize;
				${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
			}
		}
	}

	.seats-view {
		.no-seats-wrapper {
			height: unset !important;
			align-items: flex-start;
			width: 100%;
			padding: 2rem 2.4rem 0 !important;

			.date-time-details {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
				color: ${COLORS.GRAY.G4};
				margin-top: 8px;
			}
			span {
				color: ${colors.GREY_DS.G2};
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			}
		}
	}

	.seats-wrapper {
		margin-top: 2.4rem !important;
	}

	.seat-details-wrapper {
		padding: 0;
		border-radius: 0.6rem;
		margin: 0 2.4rem 1.6rem;
	}

	.seat-details-info {
		padding: 1.2rem 1rem;
	}

	.seat-details-section {
		.seat {
			color: ${colors.GREY_DS.G3};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		}

		.seat-heading-details {
			display: flex;
			align-items: center;

			.seat-color-dot {
				margin-left: 0.8rem;
				width: 1.2rem;
				height: 1.2rem;
				border-radius: 50%;
			}
		}

		.seat-heading {
			color: ${colors.GREY_DS.G3};
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		}

		.seat-details-close-undo span {
			color: ${colors.PURPS};
		}

		.original-price {
			color: ${colors.GREY_DS.G4a};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		}
	}

	.seat-description .seat {
		margin: 0.4rem 0 0;
		color: ${colors.GREY_DS.G3};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
	}

	.seat-details-wrapper-close {
		width: 2rem;
		height: 2rem;
		top: 2.2rem;
		right: 2.4rem;

		svg {
			width: 1.33rem;
			height: 1.33rem;
		}
	}

	.seat-details-section-undo {
		.undoInfo {
			color: ${colors.GREY_DS.G3};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		}
	}

	.seat-details-close {
		border-left: 1px solid ${colors.GREY_DS.G6};
		display: flex;
		flex-direction: column;
		padding: 1rem;

		span {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		}

		svg {
			width: 1.4rem;
			height: 1.4rem;
			margin-bottom: 0.4rem;
			fill: ${colors.WHITE};
		}
	}

	.seat-details-close-undo {
		span {
			color: ${colors.PURPS};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
		}
	}
`;

const SelectedSeatsDescription = styled.p`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	color: ${colors.GREY.G3};
	text-align: start;
`;

type Props = {
	inventoryMap?: any;
	selectedSeats?: any[];
	currency?: string;
	onSeatRemoved?: (...args: any[]) => any;
	onNextClick?: (...args: any[]) => any;
	onSeatAdd?: (...args: any[]) => any;
	lastAddedSeat?: any;
	lastRemovedSeat?: any;
	enableUndoMode?: (...args: any[]) => any;
	isUndoMode?: boolean;
	invalidBookableFromSelectedSeats?: any;
	nextButtonClicked?: boolean;
	toastMessageShown?: boolean;
	pricing?: any;
	product?: any;
};

type State = any;

class SeatmapSeatsColumn extends React.Component<Props, State> {
	state = {
		collapsed: true,
		peek: false,
		isSaveState: false,
		previousSelectedSeats: this.props.selectedSeats,
	};

	componentDidUpdate(prevProps: Props) {
		const { isUndoMode, toastMessageShown, selectedSeats } = this.props;
		if (isUndoMode && !this.state.isSaveState) {
			this.setState({
				previousSelectedSeats: selectedSeats,
				isSaveState: true,
			});
		}
		if (
			toastMessageShown !== prevProps.toastMessageShown &&
			toastMessageShown
		) {
			this.handleToggleView();
		}
	}

	onSeatRemoved = (seatId: any) => {
		this.setState({
			peek: false,
			peekSeat: null,
		});
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		this.props.onSeatRemoved(seatId);
	};

	getSeats = () => {
		const { currency, selectedSeats, onSeatAdd } = this.props;
		const { previousSelectedSeats } = this.state;
		const seats = this.state.peek
			? [(this.state as any).peekSeat]
			: previousSelectedSeats;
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
					color,
					price,
					description,
					netPrice,
					seatCode,
					originalPrice,
				} = seat;
				// @ts-expect-error TS(2532): Object is possibly 'undefined'.
				const isSelectedSeat = selectedSeats.some(
					selectedSeat => selectedSeat.id === id,
				);
				return (
					<SeatmapSeatDetails
						id={id}
						seat={seatNumber}
						section={seatSection}
						row={seatRow}
						key={id}
						isSelectedSeat={isSelectedSeat}
						price={price}
						color={color}
						seatInvalidityDetails={
							invalidBookableFromSelectedSeats &&
							invalidBookableFromSelectedSeats?.[id]
								? invalidBookableFromSelectedSeats?.[id]
								: null
						}
						netPrice={netPrice}
						originalPrice={originalPrice}
						currency={currency}
						description={description}
						priceWithCurrency={priceWithCurrency}
						onCloseClick={identity => this.onSeatRemoved(identity)}
						onUndoClick={identity =>
							onSeatAdd ? onSeatAdd(identity) : undefined
						}
						code={seatCode}
						mbName={(this.props as any).mbName}
						tgid={this.props.product.id}
						// @ts-expect-error
						pricing={this.props.pricing}
					/>
				);
			});
	};

	getTotalPriceWithCurrency = (seats: any, currency: any) => {
		if (seats && seats.length > 0) {
			let totalPrice = 0;
			for (let i = 0; i < seats.length; i++) {
				totalPrice += parseFloat(seats[i].price);
			}
			return `${currency}${totalPrice.toFixed(2)}`;
		}

		return '';
	};

	handleToggleView = () => {
		const { collapsed } = this.state;
		// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
		const { product, pricing, mbName } = this.props;

		trackMwebDrawer({
			isOpen: this.state.collapsed,
			// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
			flowType: getAnalyticsFlowType(pricing),
			tgid: product.id,
			type: 'Selected Seat Drawer',
			[ANALYTICS_PROPERTIES.MB_NAME]:
				mbName === 'Headout' ? null : mbName,
		});

		const { selectedSeats, enableUndoMode } = this.props;
		if (selectedSeats && selectedSeats.length === 0) {
			this.setState({
				collapsed: true,
				peeek: false,
				isSaveState: false,
				previousSelectedSeats: selectedSeats,
			});
		}
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		enableUndoMode(!!collapsed);
		this.setState({
			collapsed: !collapsed,
			peek: false,
		});
		if (collapsed) {
			this.setState({
				isSaveState: false,
			});
		}
	};

	closeSeatDetails = () => {
		const { collapsed } = this.state;
		// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
		const { product, pricing, mbName, selectedSeats, enableUndoMode } =
			this.props;
		if (selectedSeats && selectedSeats.length === 0) {
			this.setState({
				collapsed: true,
				peeek: false,
				isSaveState: false,
				previousSelectedSeats: selectedSeats,
			});
		}
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		enableUndoMode(!!collapsed);
		this.setState({
			collapsed: true,
			isSaveState: false,
		});
		trackMwebDrawer({
			isOpen: false,
			// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
			flowType: getAnalyticsFlowType(pricing),
			tgid: product.id,
			type: 'Selected Seat Drawer',
			[ANALYTICS_PROPERTIES.MB_NAME]:
				mbName === 'Headout' ? null : mbName,
		});
	};

	swallowClick = (e: any) => {
		e.stopPropagation();
	};

	render() {
		const {
			selectedSeats,
			currency,
			inventoryMap,
			nextButtonClicked,
			onNextClick,
			product,
			// @ts-expect-error TS(2339): Property 'booking' does not exist on type 'Readonl... Remove this comment to see the full error message
			booking,
		} = this.props;
		const { selectedDate, selectedTime } = booking;
		const dateTimeDetails = format(
			localDateTimetoJSDate(selectedDate, selectedTime),
			'ddd, mmm d, hh:MM TT',
		);
		const { name, id } = product;
		const partTwoTime = hpPartTwoTime(selectedTime);
		const partTwodayJSTime = dayjs(partTwoTime, 'HH:mm:ss');
		const { collapsed, peek, previousSelectedSeats } = this.state;
		const totalPrice = this.getTotalPriceWithCurrency(
			selectedSeats,
			currency,
		);
		let showText = strings.VPSM_YOUR_SEATS;
		if (!inventoryMap) {
			showText = strings.VPSM_LOADING_SEATS;
		} else if (Object.keys(inventoryMap).length === 0) {
			showText = strings.VPSM_SEAT_SOLD_OUT;
		} else if (totalPrice === '') {
			showText = strings.VPSM_YOUR_SEATS;
		} else if (peek) {
			showText = strings.VPSM_SEAT_ADDED;
		}
		const emptyDiv = <div className='white-empty-div' />;
		const showFullView =
			previousSelectedSeats && previousSelectedSeats.length > 3;
		if (
			!collapsed &&
			totalPrice === '' &&
			previousSelectedSeats &&
			previousSelectedSeats.length === 0 &&
			selectedSeats &&
			selectedSeats.length === 0
		) {
			return emptyDiv;
		} else if (collapsed && totalPrice === '') {
			return emptyDiv;
		}

		return (
			<SeatsOverlayWrapper
				className={`seats-overlay-wrapper ${
					collapsed ? 'collapsed' : 'expanded'
				}  overlay `}
				// @ts-expect-error TS(2769): No overload matches this call.
				onClick={collapsed ? null : this.handleToggleView}
			>
				<div
					className={`seats-column-wrapper ${
						totalPrice === '' ? '' : 'has-seats'
					} ${collapsed ? 'collapsed' : 'expanded'} partial-view`}
					// @ts-expect-error TS(2322): Type '((e: any) => void) | null' is not assignable... Remove this comment to see the full error message
					onClick={collapsed ? null : this.swallowClick}
				>
					<Conditional if={!collapsed || peek}>
						<div className='seats-view partial-view'>
							<div className='no-seats-wrapper'>
								<LSpan>{name}</LSpan>
								<Conditional
									if={
										String(id) ===
										HARRY_POTTER_CURSED_CHILD_TGID
									}
								>
									<SelectedSeatsDescription>
										{strings.SELECTED_SEATS_DESCRIPTION}
									</SelectedSeatsDescription>
								</Conditional>
								<span className='date-time-details'>
									{dateTimeDetails}
									{String(id) ===
										HARRY_POTTER_CURSED_CHILD_TGID &&
										partTwodayJSTime.format(' & hh:mm A')}
								</span>
							</div>
							<div
								className='seat-details-wrapper-close'
								onClick={this.closeSeatDetails}
							>
								<CrossSvg />
							</div>
							<div
								className='seats-wrapper partial-view'
								ref={node => {
									(this as any).seatsWrapper = node;
								}}
							>
								{this.getSeats()}
							</div>
						</div>
					</Conditional>
					<div className='bottom-bar'>
						<div
							className='seats-view-toggle'
							onClick={this.handleToggleView}
						>
							<div className='num-seats-wrapper'>
								<LSpan className='num-seats'>
									{/* @ts-expect-error TS(2532): Object is possibly 'undefined'. */}
									{selectedSeats.length}{' '}
									{/* @ts-expect-error TS(2532): Object is possibly 'undefined'. */}
									{selectedSeats.length > 1
										? strings.VP_SEAT.plural
										: strings.VP_SEAT.singular}{' '}
									{totalPrice === ''
										? ''
										: ` | ${totalPrice}`}
								</LSpan>
							</div>
							<div className='details-toggle'>
								<span className='details'>
									{collapsed
										? strings.CMN_DETAILS.view
										: strings.CMN_DETAILS.hide}
								</span>
							</div>
						</div>
						<div
							className={`next-button ${
								totalPrice === '' || nextButtonClicked
									? ''
									: 'core-primary-button selectable'
							}`}
							onClick={onNextClick}
						>
							{nextButtonClicked ? (
								<div className='spinning-loader' />
							) : (
								<LSpan>{strings.CMN_NEXT.toLowerCase()}</LSpan>
							)}
						</div>
					</div>
				</div>
			</SeatsOverlayWrapper>
		);
	}
}

export default SeatmapSeatsColumn;
