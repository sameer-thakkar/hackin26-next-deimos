import React from 'react';

import { smoothScroll } from 'Utils/scrollUtils';

import NoTailArrow from './noTailArrow';

type OwnProps = {
	className?: string;
	elementsToSlide?: number;
	showScrollbar?: boolean;
	prevElement?: React.ReactElement;
	nextElement?: React.ReactElement;
	initialIndex?: number;
	children: React.ReactNode;
};

type State = any;

type Props = OwnProps & typeof HorizontalScroll.defaultProps;

class HorizontalScroll extends React.Component<Props, State> {
	static defaultProps = {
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

	constructor(props: any, context: any) {
		super(props, context);
		this.state = {
			isAnimating: false,
			// @ts-expect-error TS(2532): Object is possibly 'undefined'.
			prevVisible: this.props.initialIndex > 0,
			nextVisible: false,
		};
	}

	componentDidMount() {
		const { initialIndex } = this.props;
		if (initialIndex) {
			this.scrollTo(initialIndex);
		}
		(this as any).horizontalScrollContainer.addEventListener(
			'scroll',
			this.handleScroll,
			{ passive: false, capture: true },
		);
		(this as any).horizontalScrollContainer.addEventListener(
			'mousewheel',
			this.handleScroll,
			{ passive: false, capture: true },
		);
		this.updatePrevNextVisibilities();
	}

	shouldComponentUpdate(nextProps: Props, nextState: State) {
		return (
			nextProps.className !== this.props.className ||
			nextProps.showScrollbar !== this.props.showScrollbar ||
			(nextProps as any).children !== this.props.children ||
			nextState.prevVisible !== this.state.prevVisible ||
			nextState.nextVisible !== this.state.nextVisible
		);
	}

	componentWillUnmount() {
		(this as any).horizontalScrollContainer.removeEventListener(
			'scroll',
			this.handleScroll,
			{ passive: false, capture: true },
		);
		(this as any).horizontalScrollContainer.removeEventListener(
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
			(this as any).horizontalScrollWrapper.scrollWidth /
			(this.props.children as any).length
		);
	}

	handleScroll = () => this.updatePrevNextVisibilities();

	handlePrev = () => {
		const curScroll = (this as any).horizontalScrollContainer.scrollLeft;
		let endScroll =
			curScroll - this.getChildWidth() * this.props.elementsToSlide;
		if (endScroll < 0) endScroll = 0;
		smoothScroll(
			endScroll,
			500,
			this.onAnimationEnd,
			(this as any).horizontalScrollContainer,
			true,
		);
		this.setState({ isAnimating: true });
	};

	handleNext = () => {
		const curScroll = (this as any).horizontalScrollContainer.scrollLeft;
		let endScroll =
			curScroll + this.getChildWidth() * this.props.elementsToSlide;
		const scrollContainerRect = (
			this as any
		).horizontalScrollContainer.getBoundingClientRect();
		const scrollContainerWidth =
			scrollContainerRect.right - scrollContainerRect.left;
		const maxScroll =
			(this as any).horizontalScrollContainer.scrollWidth -
			scrollContainerWidth;
		if (endScroll > maxScroll) endScroll = maxScroll;
		smoothScroll(
			endScroll,
			500,
			this.onAnimationEnd,
			(this as any).horizontalScrollContainer,
			true,
		);
		this.setState({ isAnimating: true });
	};

	scrollTo(index: any) {
		const scrollContainerRect = (
			this as any
		).horizontalScrollContainer.getBoundingClientRect();
		const scrollContainerWidth =
			scrollContainerRect.right - scrollContainerRect.left;
		const maxScroll =
			(this as any).horizontalScrollContainer.scrollWidth -
			scrollContainerWidth;
		let endScroll = this.getChildWidth() * index;
		if (endScroll > maxScroll) endScroll = maxScroll;
		smoothScroll(
			endScroll,
			500,
			this.onAnimationEnd,
			(this as any).horizontalScrollContainer,
			true,
		);
		this.setState({ isAnimating: true });
	}

	updatePrevNextVisibilities() {
		const curScroll = (this as any).horizontalScrollContainer.scrollLeft;
		const scrollContainerRect = (
			this as any
		).horizontalScrollContainer.getBoundingClientRect();
		const scrollContainerWidth =
			scrollContainerRect.right - scrollContainerRect.left;
		const maxScroll =
			(this as any).horizontalScrollContainer.scrollWidth -
			scrollContainerWidth;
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
						(this as any).horizontalScrollContainer = node;
					}}
				>
					<div
						className='scroll-wrapper'
						ref={node => {
							(this as any).horizontalScrollWrapper = node;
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

export default HorizontalScroll;
