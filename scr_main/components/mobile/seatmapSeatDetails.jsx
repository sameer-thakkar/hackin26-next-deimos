import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from 'Components/core/common/embedSVG';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

class SeatmapSeatDetails extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		row: PropTypes.string,
		seat: PropTypes.string,
		section: PropTypes.string,
		priceWithCurrency: PropTypes.string,
		color: PropTypes.string,
		originalPrice: PropTypes.number,
		price: PropTypes.number,
		description: PropTypes.string,
		discount: PropTypes.string,
		onCloseClick: PropTypes.func,
		onUndoClick: PropTypes.func,
		isSelectedSeat: PropTypes.bool,
	};

	constructor(props) {
		super(props);
		this.state = {
			isRemovedSeat: !this.props.isSelectedSeat,
		};
		this.svg = require('static/svg/product.svg');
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
		const { id } = this.props;
		this.setState({ isRemovedSeat: false });
		this.props.onCloseClick(id);
	};

	render() {
		const {
			row,
			seat,
			section,
			priceWithCurrency,
			color,
			description,
			originalPrice,
			discount,
			price,
		} = this.props;
		const { isRemovedSeat } = this.state;
		const seatColorStyle = {
			color,
		};
		let netPrice = originalPrice;
		if (!originalPrice) {
			netPrice = price;
		}
		return !isRemovedSeat ? (
			<div className='seat-details-wrapper'>
				<div className='seat-details'>
					<div className='seat-details-section start'>
						<span className='seat section-name'>{section}</span>
						<span
							className='seat-heading name'
							style={seatColorStyle}
						>{`${row}${seat}`}</span>
						<span className='seat addInfo'>
							{description || ''}
						</span>
					</div>
					<div className='seat-details-section end'>
						<span
							className={`seat original-price ${
								netPrice <= price ? 'non-visible' : ''
							}`}
						>
							{netPrice}
						</span>
						<span className='seat-heading price'>
							{priceWithCurrency || 'NA'}
						</span>
						<span className='seat discount'>
							{discount
								? strings.formatString(
										strings.VPPI_DISCOUNT,
										discount.toString(),
								  )
								: ''}
						</span>
					</div>
				</div>
				{this.props.onCloseClick || false ? (
					<div
						className='seat-details-close'
						onClick={this.handleSeatRemove}
					>
						<EmbedSvg
							path={this.svg}
							className='cross-svg'
							symbolID='cross'
						/>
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
						<span className='seat section-name non-visible'>
							{description || ''}
						</span>
					</div>
					<div className='seat-details-section-undo end'>
						<LSpan className='seat undoInfo'>
							{strings.VP_SEAT_REMOVED}
						</LSpan>
					</div>
				</div>
				{this.props.onCloseClick || false ? (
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
