import React from 'react';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';
import LSpan from '../common/localizedTags/localizedSpan';
import { CrossCircle } from 'Assets/svg/mobile/bookingPage';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { ANALYTICS_PROPERTIES, ANALYTICS_EVENTS } from 'Constants/analytics';
import { trackEvent } from 'Utils/analytics';
class SeatmapSeatDetails extends React.Component {
	static propTypes = {
		id: PropTypes.string,
		row: PropTypes.string,
		seat: PropTypes.string,
		section: PropTypes.string,
		priceWithCurrency: PropTypes.string,
		color: PropTypes.string,
		currency: PropTypes.string,
		originalPrice: PropTypes.number,
		price: PropTypes.number,
		netPrice: PropTypes.number,
		description: PropTypes.string,
		discount: PropTypes.string,
		onCloseClick: PropTypes.func,
		onUndoClick: PropTypes.func,
		isSelectedSeat: PropTypes.bool,
		seatInvalidityDetails: PropTypes.object,
		mbName: PropTypes.string,
		code: PropTypes.string,
		tgid: PropTypes.number,
	};

	constructor(props) {
		super(props);
		this.state = {
			isRemovedSeat: !this.props.isSelectedSeat,
		};
	}

	getToolTipItemHtml(item, value) {
		return (
			<div className={`seat-details-item item-${item}`}>
				<div className='item-value'>
					<span>{value}</span>
				</div>
			</div>
		);
	}
	handleSeatRemove = () => {
		const { id } = this.props;
		this.setState({ isRemovedSeat: true });
		this.props.onCloseClick(id);
	};

	handleSeatUndo = () => {
		const {
			id,
			tgid,
			pricing,
			mbName,
			code,
			section,
			description,
			price,
		} = this.props;
		this.setState({ isRemovedSeat: false });
		this.props.onCloseClick(id);

		const flowType = getAnalyticsFlowType(pricing);
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEATMAP.SELECT_UNDO_CLICK,
			[ANALYTICS_PROPERTIES.TGID]: tgid,
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: flowType,
			[ANALYTICS_PROPERTIES.MB_NAME]:
				mbName === 'Headout' ? null : mbName,
			[ANALYTICS_PROPERTIES.SEAT.NUMBER]: code,
			[ANALYTICS_PROPERTIES.SEAT.SECTION]: section,
			[ANALYTICS_PROPERTIES.SEAT.RESTRICTED]: !!description,
			[ANALYTICS_PROPERTIES.SEAT.RESTRICTION_REASON]: description,
			[ANALYTICS_PROPERTIES.SEAT.PRICE]: price,
		});
	};

	render() {
		const {
			row,
			seat,
			section,
			priceWithCurrency,
			color,
			description,
			netPrice,
			currency,
			price,
			seatInvalidityDetails,
			onCloseClick,
		} = this.props;
		const { isRemovedSeat } = this.state;
		const seatColorStyle = {
			backgroundColor: color,
		};
		let originalPrice = netPrice;
		if (!originalPrice) {
			originalPrice = price;
		}
		return !isRemovedSeat ? (
			<div
				className={`seat-details-wrapper ${
					seatInvalidityDetails ? 'error-border' : ''
				}`}
			>
				<div className='seat-details-info'>
					<div className='seat-details'>
						<div className='seat-details-section start'>
							<span className='seat section-name'>{section}</span>
							<div className='seat-heading-details'>
								<span className='seat-heading name'>{`${row}${seat}`}</span>
								<span
									className='seat-color-dot'
									style={seatColorStyle}
								/>
							</div>
						</div>
						<div className='seat-details-section end'>
							<span
								className={`seat original-price ${
									originalPrice <= price ? 'non-visible' : ''
								}`}
							>
								{`${currency}${originalPrice}`}
							</span>
							<span className='seat-heading price'>
								{priceWithCurrency || 'NA'}
							</span>
						</div>
					</div>
					{description ? (
						<div className='seat-description'>
							<span className='seat addInfo'>
								{description || ''}
							</span>
						</div>
					) : null}
					{seatInvalidityDetails ? (
						<div className='seat-description'>
							<span className='seat invalid-seat'>
								{strings.SEATMAP_SEATS_SELECTION[
									seatInvalidityDetails?.unvalidityReason
								] || ''}
							</span>
						</div>
					) : null}
				</div>
				{onCloseClick || false ? (
					<div
						className='seat-details-close'
						onClick={this.handleSeatRemove}
					>
						<CrossCircle className='cross-circle' />
						<LSpan>{strings.REMOVE}</LSpan>
					</div>
				) : null}
			</div>
		) : (
			<div className='seat-details-wrapper-undo'>
				<div className='seat-details-undo'>
					<div className='seat-details-section-undo start'>
						<span className='seat section-name non-visible'>
							{section}
						</span>
						<span className='seat-heading-undo'>{`${row}${seat}`}</span>
					</div>
					<div className='seat-details-section-undo end'>
						<LSpan className='seat undoInfo'>
							{strings.VP_SEAT_REMOVED}
						</LSpan>
					</div>
				</div>
				{onCloseClick || false ? (
					<div
						className='seat-details-close-undo'
						onClick={this.handleSeatUndo}
					>
						<LSpan>{strings.VP_UNDO}</LSpan>
					</div>
				) : null}
			</div>
		);
	}
}

export default SeatmapSeatDetails;
