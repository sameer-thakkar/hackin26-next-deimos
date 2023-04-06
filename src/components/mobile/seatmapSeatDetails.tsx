import React from 'react';

import { CrossCircle } from 'Assets/svg/mobile/bookingPage';

import { trackEvent } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import LSpan from '../common/localizedTags/localizedSpan';

type Props = {
	id?: string;
	row?: string;
	seat?: string;
	section?: string;
	priceWithCurrency?: string;
	color?: string;
	currency?: string;
	originalPrice?: number;
	price?: number;
	netPrice?: number;
	description?: string;
	discount?: string;
	onCloseClick?: (...args: any[]) => any;
	onUndoClick?: (...args: any[]) => any;
	isSelectedSeat?: boolean;
	seatInvalidityDetails?: any;
	mbName?: string;
	code?: string;
	tgid?: number;
};

type State = any;

class SeatmapSeatDetails extends React.Component<Props, State> {
	constructor(props: Props) {
		super(props);
		this.state = {
			isRemovedSeat: !this.props.isSelectedSeat,
		};
	}

	getToolTipItemHtml(item: any, value: any) {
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
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		this.props.onCloseClick(id);
	};

	handleSeatUndo = () => {
		// @ts-expect-error TS(2339): Property 'pricing' does not exist on type 'Readonl... Remove this comment to see the full error message
		const { id, tgid, pricing, mbName, code, section, description, price } =
			this.props;
		this.setState({ isRemovedSeat: false });
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		this.props.onCloseClick(id);

		// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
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
			currency,
			price,
			seatInvalidityDetails,
			onCloseClick,
			originalPrice,
		} = this.props;
		const { isRemovedSeat } = this.state;
		const seatColorStyle = {
			backgroundColor: color,
		};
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
									// @ts-expect-error TS(2532): Object is possibly 'undefined'.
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
