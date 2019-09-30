import React from 'react';
import PropTypes from 'prop-types';

export default class ProductCTA extends React.Component {
	static propTypes = {
		product: PropTypes.object.isRequired,
		onBookButtonPress: PropTypes.func.isRequired,
	};
	isInventoryAvailable() {
		const inventoryList = this.props.product.get('inventoryList');
		return inventoryList && inventoryList.size > 0;
	}
	render() {
		const isInventoryAvailable = this.isInventoryAvailable();
		return (
			<div
				className={`book-now ${
					this.isInventoryAvailable() ? 'available' : 'not-available'
				}`}
				onClick={this.props.onBookButtonPress}
			>
				<span>
					{`${isInventoryAvailable ? "Let's Go" : 'Unavailable'}`}
				</span>
			</div>
		);
	}
}
