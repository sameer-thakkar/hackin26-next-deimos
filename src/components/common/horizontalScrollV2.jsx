import React from 'react';
import PropTypes from 'prop-types';

import { smoothScroll } from 'Utils/scrollUtils';

import NoTailArrow from './noTailArrow';

class HorizontalScroll extends React.Component {
	static propTypes = {
		className: PropTypes.string,
		elementsToSlide: PropTypes.number,
		showScrollbar: PropTypes.bool,
		children: PropTypes.array,
		prevElement: PropTypes.element,
		nextElement: PropTypes.element,
		initialIndex: PropTypes.number,
	};

	constructor(props, context) {
		super(props, context);
		this.state = {
			isAnimating: false,
			prevVisible: this.props.initialIndex > 0,
			nextVisible: false,
		};
	}

	componentDidMount() {
		const { initialIndex } = this.props;
		if (initialIndex) {
			this.scrollTo(initialIndex);
		}
		this.horizontalScrollContainer.addEventListener(
			'scroll',
			this.handleScroll,
			{ passive: false, capture: true },
		);
		this.horizontalScrollContainer.addEventListener(
			'mousewheel',
			this.handleScroll,
			{ passive: false, capture: true },
		);
		this.updatePrevNextVisibilities();
	}

	shouldComponentUpdate(nextProps, nextState) {
		return (
			nextProps.className !== this.props.className ||
			nextProps.showScrollbar !== this.props.showScrollbar ||
			nextProps.children !== this.props.children ||
			nextState.prevVisible !== this.state.prevVisible ||
			nextState.nextVisible !== this.state.nextVisible
		);
	}

	componentWillUnmount() {
		this.horizontalScrollContainer.removeEventListener(
			'scroll',
			this.handleScroll,
			{ passive: false, capture: true },
		);
		this.horizontalScrollContainer.removeEventListener(
			'mousewheel',
			this.handleScroll,
			{ passive: false, capture: true },
		);
	}

	onAnimationEnd = () => {
		this.setState({ isAnimating: false });
	};

	getSlideWidth() {
		return this.getChildWidth() * this.props.elementsToSlide;
	}

	getChildWidth() {
		return (
			this.horizontalScrollWrapper.scrollWidth /
			this.props.children.length
		);
	}

	handleScroll = () => this.updatePrevNextVisibilities();

	handlePrev = () => {
		const curScroll = this.horizontalScrollContainer.scrollLeft;
		let endScroll =
			curScroll - this.getChildWidth() * this.props.elementsToSlide;
		if (endScroll < 0) endScroll = 0;
		smoothScroll(
			endScroll,
			500,
			this.onAnimationEnd,
			this.horizontalScrollContainer,
			true,
		);
		this.setState({ isAnimating: true });
	};

	handleNext = () => {
		const curScroll = this.horizontalScrollContainer.scrollLeft;
		let endScroll =
			curScroll + this.getChildWidth() * this.props.elementsToSlide;
		const scrollContainerRect = this.horizontalScrollContainer.getBoundingClientRect();
		const scrollContainerWidth =
			scrollContainerRect.right - scrollContainerRect.left;
		const maxScroll =
			this.horizontalScrollContainer.scrollWidth - scrollContainerWidth;
		if (endScroll > maxScroll) endScroll = maxScroll;
		smoothScroll(
			endScroll,
			500,
			this.onAnimationEnd,
			this.horizontalScrollContainer,
			true,
		);
		this.setState({ isAnimating: true });
	};

	scrollTo(index) {
		const scrollContainerRect = this.horizontalScrollContainer.getBoundingClientRect();
		const scrollContainerWidth =
			scrollContainerRect.right - scrollContainerRect.left;
		const maxScroll =
			this.horizontalScrollContainer.scrollWidth - scrollContainerWidth;
		let endScroll = this.getChildWidth() * index;
		if (endScroll > maxScroll) endScroll = maxScroll;
		smoothScroll(
			endScroll,
			500,
			this.onAnimationEnd,
			this.horizontalScrollContainer,
			true,
		);
		this.setState({ isAnimating: true });
	}

	updatePrevNextVisibilities() {
		const curScroll = this.horizontalScrollContainer.scrollLeft;
		const scrollContainerRect = this.horizontalScrollContainer.getBoundingClientRect();
		const scrollContainerWidth =
			scrollContainerRect.right - scrollContainerRect.left;
		const maxScroll =
			this.horizontalScrollContainer.scrollWidth - scrollContainerWidth;
		this.setState({
			prevVisible: curScroll > 0,
			nextVisible: curScroll < maxScroll,
		});
	}

	render() {
		const noTailArrow = <NoTailArrow />;
		const { prevElement, nextElement, showScrollbar } = this.props;
		return (
			<div className={`scroll-container-wrapper ${this.props.className}`}>
				<div
					className={`scroll-prev ${
						this.state.prevVisible ? '' : 'hidden'
					}`}
					onClick={this.handlePrev}
				>
					{prevElement || noTailArrow}
				</div>
				<div
					className={`scroll-container ${
						showScrollbar ? 'show-scrollbar' : ''
					}`}
					ref={node => {
						this.horizontalScrollContainer = node;
					}}
				>
					<div
						className='scroll-wrapper'
						ref={node => {
							this.horizontalScrollWrapper = node;
						}}
					>
						{this.props.children}
					</div>
				</div>
				<div
					className={`scroll-next ${
						this.state.nextVisible ? '' : 'hidden'
					}`}
					onClick={this.handleNext}
				>
					{nextElement || noTailArrow}
				</div>
			</div>
		);
	}
}

HorizontalScroll.defaultProps = {
	showScrollbar: false,
	elementsToSlide: 2,
	className: '',
	arrowProps: {
		scaleX: 0.22221979,
		scaleY: 0.22221979,
		translateX: -2.1387033,
		translateY: -1.8887697,
		height: 18,
		width: 18,
	},
};

export default HorizontalScroll;
