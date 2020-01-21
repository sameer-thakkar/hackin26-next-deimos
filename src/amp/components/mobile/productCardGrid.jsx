import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import { Link } from 'react-router';
import ProductCardComp from './productCardComponent';

class ProductCardGrid extends React.PureComponent {
	static propTypes = {
		productIds: PropTypes.instanceOf(List).isRequired,
		showMoreText: PropTypes.string,
		showMoreLink: PropTypes.string,
		className: PropTypes.string,
		showCityName: PropTypes.bool.isRequired,
		horizontal: PropTypes.bool,
	};

	mapProductIdToProps = productId => ({
		id: productId,
		showCityName: this.props.showCityName,
	});

	render() {
		const { productIds } = this.props;
		const productCardComps = productIds
			.map(this.mapProductIdToProps)
			.map(props => <ProductCardComp key={props.id} {...props} />);

		const viewAllLink = this.props.showMoreLink ? (
			<Link className='show-more' to={this.props.showMoreLink}>
				{this.props.showMoreText}
			</Link>
		) : (
			''
		);
		return (
			<div
				className={`product-list-wrapper ${this.props.className || ''}`}
			>
				<div className='product-grid-wrapper horizontal'>
					<amp-carousel
						autoplay=''
						controls=''
						height='320'
						width='340'
						layout='responsive'
						type='slides'
					>
						{productCardComps}
					</amp-carousel>
				</div>
				{viewAllLink}
			</div>
		);
	}
}

export default ProductCardGrid;
