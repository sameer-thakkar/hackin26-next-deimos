import React from 'react';

import { CrossSvg } from 'Assets/svg/product';

import { strings } from 'Constants/strings';

type Props = {
	id?: string;
	row?: string;
	seat?: string;
	section?: string;
	priceWithCurrency?: string;
	onCloseClick?: (...args: any[]) => any;
	color?: string;
	description?: string;
	originalPrice?: number;
	price?: number;
	netPrice?: number;
	discount?: string;
	currency?: any;
	seatInvalidityDetails?: any;
};

class SeatmapSeatDetails extends React.Component<Props> {
	constructor(props: Props) {
		super(props);
	}

	onSeatRemove = (id: any) => {
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		this.props.onCloseClick(id);
	};

	getToolTipItemHtml = (item: any, value: any) => (
		<div className={`seat-details-item item-${item}`}>
			<div className='item-heading'>
				<span>{item.toUpperCase()}</span>
			</div>
			<div className='item-value'>
				<span>{value}</span>
			</div>
		</div>
	);

	render() {
		const {
			id,
			row,
			seat,
			section,
			priceWithCurrency,
			color,
			description,
			price,
			currency,
			onCloseClick,
			seatInvalidityDetails,
			originalPrice,
		} = this.props;
		const seatColorStyle = {
			backgroundColor: color,
		};

		return (
			<div className='seat-details-wrapper'>
				<div className='seat-details'>
					<div className='seat-details-section start'>
						<span className='seat section-name'>{section}</span>
						<div className='seat-heading-wrapper'>
							<span className='seat-heading name'>{`${row}${seat}`}</span>
							<span
								className='seat-color'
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
								seatInvalidityDetails?.unvalidityReason ??
									'ERROR_MESSAGE'
							] || ''}
						</span>
					</div>
				) : null}
				{onCloseClick || false ? (
					<div
						className='seat-details-close'
						onClick={() => this.onSeatRemove(id)}
					>
						<CrossSvg className='cross-svg' />
					</div>
				) : null}
			</div>
		);
	}
}

export default SeatmapSeatDetails;
