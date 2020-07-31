import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import ProductCardComp from '../common/productCardComponent';

class VerticalProductCards extends React.PureComponent {
	static propTypes = {
		productIds: PropTypes.instanceOf(List).isRequired,
		showCityName: PropTypes.bool.isRequired,
	};
	mapProductCardToProps = productId => {
		const { showCityName } = this.props;
		return { id: productId, showCityName };
	};
	render() {
		return (
			<div className='product-card-vertical-list'>
				{this.props.productIds
					.map(productId => this.mapProductCardToProps(productId))
					.map((props, index) => (
						<ProductCardComp
							key={props.id}
							cardIndex={index}
							{...props}
						/>
					))}
			</div>
		);
	}
}

export default VerticalProductCards;
