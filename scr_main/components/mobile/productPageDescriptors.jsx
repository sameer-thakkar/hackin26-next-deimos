import React from 'react';
import { withCookies } from 'react-cookie';
import ProductPageDescriptorsBase from 'Components/common/productPageDescriptors';
import TourDescriptor from 'Components/common/tourDescriptor';
import requestAnimFrame from 'Utils/requestAnimFrameShimLayer';

/**
 * Product page descriptors
 */

class ProductPageDescriptors extends ProductPageDescriptorsBase {
	state = {
		collapsed: false,
	};

	shouldComponentUpdate(nextProps, nextState) {
		return (
			nextProps.url !== this.props.url ||
			nextState.collapsed !== this.state.collapsed
		);
	}

	componentDidUpdate() {
		if (!this.state.collapsed) {
			this.scrollDescriptors();
		}
	}

	scrollDescriptors = (scrollDuration = 300) => {
		const descriptors = this.descriptorList;
		const scrollFrom = 0;
		const scrollTo = descriptors.scrollWidth - descriptors.offsetWidth;
		const scrollDiff = scrollFrom - scrollTo;

		const oldTimestamp = performance.now();
		const step = newTimestamp => {
			const easeInOutQuad = t =>
				t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

			const timeRatio = (newTimestamp - oldTimestamp) / scrollDuration;
			const easingFactor = easeInOutQuad(timeRatio);

			if (timeRatio >= 1) return;
			if (descriptors.scrollLeft === scrollTo) {
				return;
			}
			descriptors.scrollLeft = scrollFrom - scrollDiff * easingFactor;
			requestAnimFrame(step);
		};
		requestAnimFrame(step);
	};

	onMoreClick = () => {
		this.setState({ collapsed: false });
	};

	getDescriptorHTMLFromList() {
		const descriptorList = this.getDescriptorList();

		if (descriptorList.size <= 0) {
			return null;
		}
		const { collapsed } = this.state;

		const MoreDescriptor = (
			<TourDescriptor
				icon='more'
				label={['+', descriptorList.size - 2, ' More'].join('')}
				onClick={this.onMoreClick}
				key='descriptor-more'
			/>
		);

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
					: descriptorList.slice(0, 2).concat(MoreDescriptor)}
			</div>
		);
	}

	render() {
		return this.getDescriptorHTMLFromList();
	}
}

export default withCookies(ProductPageDescriptors);
