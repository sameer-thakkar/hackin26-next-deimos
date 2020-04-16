import React from 'react';
import { Cookies } from 'react-cookie';
import PropTypes from 'prop-types';
import TourDescriptor from 'Components/common/tourDescriptor';
import requestAnimFrame from 'Utils/requestAnimFrameShimLayer';
import { getDescriptorList } from 'Utils/productUtils';

class ProductPageDescriptors extends React.Component {
	state = {
		collapsed: false,
	};

	componentDidUpdate() {
		if (!this.state.collapsed) {
			this.scrollDescriptors();
		}
	}

	onMoreClick = () => {
		this.setState({ collapsed: false });
	};

	scrollDescriptors = (scrollDuration = 300) => {
		const descriptors = this.descriptorList;
		const scrollFrom = 0;
		const scrollTo =
			descriptors && descriptors.scrollWidth - descriptors.offsetWidth;
		const scrollDiff = scrollFrom - scrollTo;

		const oldTimestamp = performance.now();
		const step = newTimestamp => {
			const easeInOutQuad = t =>
				t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

			const timeRatio = (newTimestamp - oldTimestamp) / scrollDuration;
			const easingFactor = easeInOutQuad(timeRatio);

			if (timeRatio >= 1) return;
			if ((descriptors && descriptors.scrollLeft) === scrollTo) {
				return;
			}
			descriptors.scrollLeft = scrollFrom - scrollDiff * easingFactor;
			requestAnimFrame(step);
		};
		requestAnimFrame(step);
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
									label={[
										'+',
										descriptorList.size - 2,
										' More',
									].join('')}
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
	cookies: PropTypes.instanceOf(Cookies).isRequired,
};

export default ProductPageDescriptors;
