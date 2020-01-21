import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from '../core/common/embedSVG';
import { strings } from 'Constants/strings';

class SeatmapSeatDetails extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		row: PropTypes.string,
		seat: PropTypes.string,
		section: PropTypes.string,
		priceWithCurrency: PropTypes.string,
		onCloseClick: PropTypes.func,
		color: PropTypes.string,
		description: PropTypes.string,
		originalPrice: PropTypes.number,
		price: PropTypes.number,
		netPrice: PropTypes.number,
		discount: PropTypes.string,
		currency: PropTypes.currency,
		seatInvalidityDetails: PropTypes.object,
	};

	constructor(props) {
		super(props);
		this.closeSvg = require('../../../static/svg/product.svg');
	}

	onSeatRemove = id => {
		this.props.onCloseClick(id);
	};

	getToolTipItemHtml = (item, value) => (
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
			netPrice,
			currency,
			onCloseClick,
			seatInvalidityDetails,
		} = this.props;
		const seatColorStyle = {
			color,
		};
		const seatWrapperStyle = {
			border: `1px solid ${color}`,
			borderRadius: '5px',
		};
		let originalPrice = netPrice;
		if (!originalPrice) {
			originalPrice = price;
		}
		return (
			<div className='seat-details-wrapper' style={seatWrapperStyle}>
				<div className='seat-details'>
					<div className='seat-details-section start'>
						<span className='seat section-name'>{section}</span>
						<span
							className='seat-heading name'
							style={seatColorStyle}
						>{`${row}${seat}`}</span>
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
								seatInvalidityDetails.get('unvalidityReason')
							] || ''}
						</span>
					</div>
				) : null}
				{onCloseClick || false ? (
					<div
						className='seat-details-close'
						onClick={() => this.onSeatRemove(id)}
					>
						<EmbedSvg
							path={this.closeSvg}
							className='cross-svg'
							symbolID='cross'
						/>
					</div>
				) : null}
			</div>
		);
	}
}

export default SeatmapSeatDetails;
