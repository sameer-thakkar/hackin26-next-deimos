import React from 'react';
import PropTypes from 'prop-types';
import EnvUtils from 'Utils/envUtils';
import addPassiveEventListener from 'Utils/addPassiveEventListener';
import requestAnimFrame from 'Utils/requestAnimFrameShimLayer';
const window = {};

const isIntersectionSupported =
	!EnvUtils.isServer() &&
	'IntersectionObserver' in window &&
	'IntersectionObserverEntry' in window &&
	'intersectionRatio' in IntersectionObserverEntry.prototype;

class OnVisible extends React.PureComponent {
	constructor(...args) {
		super(...args);
		this.state = {
			visible: false,
		};
		this.willCheckScroll = false;
	}

	componentDidMount() {
		const { registerOnContainerMount } = this.props;
		if (registerOnContainerMount) {
			registerOnContainerMount(this.initScrollingContainer);
		} else {
			this.container = window;
			this.observeElement();
		}
	}
	componentWillUnmount() {
		this.unObserveElement();
	}
	onObserverChanges = changeList => {
		const { percent } = this.props;
		const threshold = percent > 0 ? percent / 100 : 0;
		changeList.forEach(change => {
			const isVisible = change.intersectionRatio > threshold;
			this.onVisibilityReceived(isVisible);
		});
	};
	onDOMRefAvailable = el => {
		this.holder = el;
	};
	onScroll = () => {
		if (this.willCheckScroll) return;
		requestAnimFrame(() => {
			this.checkScroll();
			this.willCheckScroll = false;
		});
		this.willCheckScroll = true;
	};
	onVisibilityReceived = isVisible => {
		const end = () => {
			this.props.onChange(this.state.visible);
		};
		if (isVisible) {
			this.setState(
				{
					visible: true,
				},
				end,
			);
			if (!this.props.bounce) {
				this.unObserveElement();
			}
		} else if (this.state.visible) {
			this.setState(
				{
					visible: false,
				},
				end,
			);
		}
	};
	observeElement = () => {
		if (isIntersectionSupported) {
			const root = this.container === window ? null : this.container;
			const { percent } = this.props;
			const rootMargin = percent < 0 ? `${-1 * percent}%` : '0px';
			const thresholdItem = percent > 0 ? percent / 100 : 0;
			this.observer = new IntersectionObserver(this.onObserverChanges, {
				root,
				rootMargin,
				threshold: [thresholdItem],
			});
			this.observer.observe(this.holder);
		} else {
			this.checkScroll();
			this.startListening();
		}
	};
	unObserveElement = () => {
		if (isIntersectionSupported) {
			if (this.observer) {
				this.observer.unobserve(this.holder);
				this.observer.disconnect();
				this.observer = null;
			}
		} else {
			this.stopListening();
		}
	};
	checkScroll = () => {
		this.onVisibilityReceived(this.isVisible());
	};
	initScrollingContainer = container => {
		this.container = container;
		this.observeElement();
	};
	isVisible = () =>
		this.props.horizontal
			? this.isHorizontallyVisible() && this.isVerticallyVisible()
			: this.isVerticallyVisible();
	isHorizontallyVisible = () => {
		if (!this.holder) return false;
		const pos = window.pageXOffset + window.innerWidth;
		const visibleTriggerRatio = this.props.percent / 100;
		const box = this.holder.getBoundingClientRect();

		const pageXOffset =
			window.pageXOffset || document.documentElement.scrollLeft;
		const docLeft = document.documentElement.clientLeft || 0;

		const left =
			box.left +
			box.width * visibleTriggerRatio +
			(pageXOffset - docLeft);
		return left < pos;
	};
	isVerticallyVisible = () => {
		if (!this.holder) return false;
		const pos = window.pageYOffset + window.innerHeight;
		const visibleTriggerRatio = this.props.percent / 100;
		const box = this.holder.getBoundingClientRect();

		const pageYOffset =
			window.pageYOffset || document.documentElement.scrollTop;
		const docTop = document.documentElement.clientTop || 0;

		const top =
			box.top + box.height * visibleTriggerRatio + (pageYOffset - docTop);
		return top < pos;
	};
	startListening() {
		addPassiveEventListener(this.container, 'scroll', this.onScroll);
		addPassiveEventListener(this.container, 'resize', this.onScroll);
		if (window !== this.container) {
			addPassiveEventListener(window, 'scroll', this.onScroll);
			addPassiveEventListener(window, 'resize', this.onScroll);
		}
	}
	stopListening() {
		this.container.removeEventListener('scroll', this.onScroll);
		this.container.removeEventListener('resize', this.onScroll);
		if (window !== this.container) {
			window.removeEventListener('scroll', this.onScroll);
			window.removeEventListener('resize', this.onScroll);
		}
	}
	render() {
		const { visible } = this.state;
		const classes = `${this.props.className || ''} ${
			visible ? this.props.visibleClassName || 'visible' : ''
		} on-visible`.trim();

		return (
			<div
				style={this.props.style}
				className={classes}
				ref={this.onDOMRefAvailable}
			>
				{this.props.children}
			</div>
		);
	}
}

OnVisible.defaultProps = {
	onChange: () => {},
	bounce: false,
	percent: 0,
};

OnVisible.propTypes = {
	className: PropTypes.string,
	style: PropTypes.object,
	visibleClassName: PropTypes.string,
	children: PropTypes.node,
	percent: PropTypes.number,
	onChange: PropTypes.func,
	bounce: PropTypes.bool,
	registerOnContainerMount: PropTypes.func, // **required** if scrollingContainer is provided
	horizontal: PropTypes.bool,
};

export default OnVisible;

export function setDefaultProps(props) {
	Object.keys(props).forEach(k => {
		OnVisible.defaultProps[k] = props[k];
	});
}
