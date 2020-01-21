import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from '../core/common/embedSVG';

class SeatmapSeatDetails extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		row: PropTypes.string,
		seat: PropTypes.string,
		section: PropTypes.string,
		priceWithCurrency: PropTypes.string,
		onCloseClick: PropTypes.func,
	};

	constructor(props) {
		super(props);
		this.closeSvg = require('static/svg/product.svg');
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
			section,
			row,
			seat,
			priceWithCurrency,
			onCloseClick,
		} = this.props;
		return (
			<div className='seat-details-wrapper-depriciated'>
				<div className='seat-details display-block'>
					<div className='seat-details-section'>
						<div className='item-value'>
							<span>{section || ''}</span>
						</div>
					</div>
					<div className='seat-details-items'>
						{this.getToolTipItemHtml('row', row || '')}
						{this.getToolTipItemHtml('seat', seat || '')}
						{this.getToolTipItemHtml(
							'price',
							priceWithCurrency || 'NA',
						)}
					</div>
				</div>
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
