import React from 'react';

import addPassiveEventListener from 'Utils/addPassiveEventListener';
import { isServer } from 'Utils/envUtils';
import requestAnimFrame from 'Utils/requestAnimFrameShimLayer';

const isIntersectionSupported =
	!isServer() &&
	'IntersectionObserver' in window &&
	'IntersectionObserverEntry' in window &&
	'intersectionRatio' in IntersectionObserverEntry.prototype;

type OwnProps = {
	className?: string;
	style?: any;
	visibleClassName?: string;
	percent?: number;
	onChange?: (...args: any[]) => any;
	bounce?: boolean;
	registerOnContainerMount?: (...args: any[]) => any;
	horizontal?: boolean;
	children: React.ReactNode;
};

type State = any;

type Props = OwnProps & typeof OnVisible.defaultProps;

class OnVisible extends React.PureComponent<Props, State> {
	static defaultProps = {
		onChange: () => {},
		bounce: false,
		percent: 0,
	};

	// @ts-expect-error TS(2370): A rest parameter must be of an array type.
	constructor(...args: Props) {
		// @ts-expect-error TS(2556): A spread argument must either have a tuple type or... Remove this comment to see the full error message
		super(...args);
		this.state = {
			visible: false,
		};
		(this as any).willCheckScroll = false;
	}

	componentDidMount() {
		const { registerOnContainerMount } = this.props;
		if (registerOnContainerMount) {
			registerOnContainerMount(this.initScrollingContainer);
		} else {
			(this as any).container = window;
			this.observeElement();
		}
	}
	componentWillUnmount() {
		this.unObserveElement();
	}
	onObserverChanges = (changeList: any) => {
		const { percent } = this.props;
		const threshold = percent > 0 ? percent / 100 : 0;
		changeList.forEach((change: any) => {
			const isVisible = change.intersectionRatio > threshold;
			this.onVisibilityReceived(isVisible);
		});
	};
	onDOMRefAvailable = (el: any) => {
		(this as any).holder = el;
	};
	onScroll = () => {
		if ((this as any).willCheckScroll) return;
		requestAnimFrame(() => {
			this.checkScroll();
			(this as any).willCheckScroll = false;
		});
		(this as any).willCheckScroll = true;
	};
	onVisibilityReceived = (isVisible: any) => {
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
			const root =
				(this as any).container === window
					? null
					: (this as any).container;
			const { percent } = this.props;
			const rootMargin = percent < 0 ? `${-1 * percent}%` : '0px';
			const thresholdItem = percent > 0 ? percent / 100 : 0;
			(this as any).observer = new IntersectionObserver(
				this.onObserverChanges,
				{
					root,
					rootMargin,
					threshold: [thresholdItem],
				},
			);
			(this as any).observer.observe((this as any).holder);
		} else {
			this.checkScroll();
			this.startListening();
		}
	};
	unObserveElement = () => {
		if (isIntersectionSupported) {
			if ((this as any).observer) {
				(this as any).observer.unobserve((this as any).holder);
				(this as any).observer.disconnect();
				(this as any).observer = null;
			}
		} else {
			this.stopListening();
		}
	};
	checkScroll = () => {
		this.onVisibilityReceived(this.isVisible());
	};
	initScrollingContainer = (container: any) => {
		(this as any).container = container;
		this.observeElement();
	};
	isVisible = () =>
		this.props.horizontal
			? this.isHorizontallyVisible() && this.isVerticallyVisible()
			: this.isVerticallyVisible();
	isHorizontallyVisible = () => {
		if (!(this as any).holder) return false;
		const pos = window.pageXOffset + window.innerWidth;
		const visibleTriggerRatio = this.props.percent / 100;
		const box = (this as any).holder.getBoundingClientRect();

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
		if (!(this as any).holder) return false;
		const pos = window.pageYOffset + window.innerHeight;
		const visibleTriggerRatio = this.props.percent / 100;
		const box = (this as any).holder.getBoundingClientRect();

		const pageYOffset =
			window.pageYOffset || document.documentElement.scrollTop;
		const docTop = document.documentElement.clientTop || 0;

		const top =
			box.top + box.height * visibleTriggerRatio + (pageYOffset - docTop);
		return top < pos;
	};
	startListening() {
		addPassiveEventListener(
			(this as any).container,
			'scroll',
			this.onScroll,
		);
		addPassiveEventListener(
			(this as any).container,
			'resize',
			this.onScroll,
		);
		if (window !== (this as any).container) {
			addPassiveEventListener(window, 'scroll', this.onScroll);
			addPassiveEventListener(window, 'resize', this.onScroll);
		}
	}
	stopListening() {
		(this as any).container.removeEventListener('scroll', this.onScroll);
		(this as any).container.removeEventListener('resize', this.onScroll);
		if (window !== (this as any).container) {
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

export default OnVisible;

export function setDefaultProps(props: any) {
	Object.keys(props).forEach(k => {
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		OnVisible.defaultProps[k] = props[k];
	});
}
