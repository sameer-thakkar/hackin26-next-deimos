import React from 'react';
import PropTypes from 'prop-types';
import TourDescriptor from '../common/tourDescriptor';
import { getDescriptorList } from 'Utils/productUtils';
import { strings } from 'Constants/strings';

class ProductPageDescriptors extends React.Component {
	state = {
		collapsed: false,
	};

	onMoreClick = () => {
		this.setState({ collapsed: false });
	};

	render() {
		const { product, cookies } = this.props;
		const descriptorList = getDescriptorList(product, cookies)
			.filter(x => x)
			.map((item, i) => (
				<TourDescriptor
					icon={item.icon}
					label={item.label}
					key={'descriptor'.concat(i)}
					isMobile={true}
				/>
			));
		if (descriptorList.size <= 0) {
			return null;
		}
		const { collapsed } = this.state;
		return (
			<div
				className={
					!collapsed
						? 'product-page-descriptors scrollable-list'
						: 'product-page-descriptors'
				}
				ref={self => {
					this.descriptorList = self;
				}}
			>
				{!collapsed || descriptorList.size <= 3
					? descriptorList
					: descriptorList
							.slice(0, 2)
							.concat(
								<TourDescriptor
									icon='more'
									isMobile={true}
									label={strings.formatString(
										strings.PLUS_MORE,
										descriptorList.size - 2,
									)}
									onClick={this.onMoreClick}
									key='descriptor-more'
								/>,
							)}
			</div>
		);
	}
}

ProductPageDescriptors.propTypes = {
	product: PropTypes.object.isRequired,
	cookies: PropTypes.object.isRequired,
};

export default ProductPageDescriptors;
