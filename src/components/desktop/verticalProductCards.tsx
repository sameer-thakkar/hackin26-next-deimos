import React from 'react';

import ProductCardComp from '../common/productCardComponent';

type Props = {
	showCityName?: boolean;
};

class VerticalProductCards extends React.PureComponent<Props> {
	mapProductCardToProps = (productId: any) => {
		const { showCityName } = this.props;
		return { id: productId, showCityName };
	};
	render() {
		return (
			<div className='product-card-vertical-list'>
				{(this.props as any).productIds
					.map((productId: any) =>
						this.mapProductCardToProps(productId),
					)
					.map((props: any, index: any) => (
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
