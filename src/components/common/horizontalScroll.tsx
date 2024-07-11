import React from 'react';

import NoTailArrow from './noTailArrow';

type OwnProps = {
	className?: string;
	elementsToSlide?: number;
	showScrollbar?: boolean;
	itemsInView?: number;
	arrowProps?: any;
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
			scrollIndex: 0,
		};
		if (props.initialIndex) {
			this.updateScrollIndex(props.initialIndex);
		}
	}

	componentDidMount() {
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
		(this as any).horizontalScrollWrapper.style.transform = `translateX(-${
			this.state.scrollIndex * this.getChildWidth()
		}px)`;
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

	getSlideWidth() {
		return this.getChildWidth() * this.props.elementsToSlide;
	}

	getChildWidth() {
		return (
			(this as any).horizontalScrollWrapper.scrollWidth /
			(this.props.children as any).length
		);
	}

	updateScrollIndex(delta: any) {
		const state = this.state;
		// @ts-expect-error TS(2542): Index signature in type 'Readonly<any>' only permi... Remove this comment to see the full error message
		state.scrollIndex += delta;
		// @ts-expect-error TS(2542): Index signature in type 'Readonly<any>' only permi... Remove this comment to see the full error message
		state.scrollIndex = Math.max(0, state.scrollIndex);
		// @ts-expect-error TS(2542): Index signature in type 'Readonly<any>' only permi... Remove this comment to see the full error message
		state.scrollIndex = Math.min(
			(this.props.children as any).length -
				(this.props?.itemsInView || 0),
			state.scrollIndex,
		);
		this.setState(state);
	}

	toggleAnimate() {
		const state = this.state;
		// @ts-expect-error TS(2542): Index signature in type 'Readonly<any>' only permi... Remove this comment to see the full error message
		state.isAnimating = !state.isAnimating;
		this.setState(state);
	}

	handleScroll = (event: any) => {
		if (!this.state.isAnimating) {
			if (event.deltaX < -1) {
				this.handlePrev();
			} else if (event.deltaX > 1) {
				this.handleNext();
			}
		}
		if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
			event.stopPropagation();
			event.preventDefault();
		}
	};

	handlePrev = () => {
		if (!this.state.isAnimating && this.state.scrollIndex > 0) {
			this.toggleAnimate();
			this.updateScrollIndex(0 - this.props.elementsToSlide);
			(
				this as any
			).horizontalScrollWrapper.style.transform = `translateX(-${
				this.state.scrollIndex * this.getChildWidth()
			}px)`;
			setTimeout(() => {
				this.toggleAnimate();
			}, 600); // same as in less file
		}
	};

	handleNext = () => {
		if (
			!this.state.isAnimating &&
			this.state.scrollIndex + this.props.itemsInView <
				(this.props.children as any).length
		) {
			this.toggleAnimate();
			this.updateScrollIndex(this.props.elementsToSlide);
			(
				this as any
			).horizontalScrollWrapper.style.transform = `translateX(-${
				this.state.scrollIndex * this.getChildWidth()
			}px)`;
			setTimeout(() => {
				this.toggleAnimate();
			}, 600); // same as in less file
		}
	};

	render() {
		const noTailArrow = <NoTailArrow {...this.props.arrowProps} />;
		return (
			<div className={`scroll-container-wrapper ${this.props.className}`}>
				<div className='scroll-prev-wrapper'>
					<div
						className={`scroll-prev ${
							// @ts-expect-error TS(2532): Object is possibly 'undefined'
							this.props.itemsInView >
							(this.props.children as any).length
								? 'hidden'
								: ''
						} ${this.state.scrollIndex === 0 ? 'disabled' : ''} `}
						onClick={this.handlePrev}
					>
						{noTailArrow}
					</div>
				</div>
				<div
					className={`scroll-container ${
						this.props.showScrollbar ? 'show-scrollbar' : ''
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
				<div className='scroll-next-wrapper'>
					<div
						className={`scroll-next ${
							// @ts-expect-error TS(2532): Object is possibly 'undefined'
							this.props.itemsInView >
							(this.props.children as any).length
								? 'hidden'
								: ''
						} ${
							this.state.scrollIndex + this.props.itemsInView >=
							(this.props.children as any).length
								? 'disabled'
								: ''
						} `}
						onClick={this.handleNext}
					>
						{noTailArrow}
					</div>
				</div>
			</div>
		);
	}
}

export default HorizontalScroll;
