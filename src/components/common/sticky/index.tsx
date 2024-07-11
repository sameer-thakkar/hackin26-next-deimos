import React from 'react';

import { CoreStickyWrapper } from './style';

class Sticky extends React.Component<{
	buffer: number;
	children: React.ReactNode;
}> {
	// @ts-expect-error TS(2564): Property 'scrollY' has no initializer and is not d... Remove this comment to see the full error message
	private scrollY: number;

	componentDidMount = () => {
		this.initializeEventListener();
		this.scrollY = 0;
	};

	componentWillUnmount = () => {
		this.deinitializeSticky();
	};

	stickyWrapper = React.createRef<HTMLDivElement>();
	stickyElement = React.createRef<HTMLDivElement>();

	initializeEventListener = () => {
		if (!document || !window) return;
		window.scroll(0, 0); // needed to get initial parent top
		document.addEventListener('scroll', this.stickyScrollHandler);
	};

	stickyScrollHandler = () => {
		const w = this.stickyWrapper.current; // wrapper
		// @ts-expect-error TS(2322): Type 'Element | null' is not assignable to type 'H... Remove this comment to see the full error message
		let p: HTMLElement = document
			? document.getElementsByClassName('core-sticky-parent')[0]
			: null; // parent

		const coreStickyElement = document.querySelector<HTMLDivElement>(
			'.core-sticky-element',
		);
		if (!coreStickyElement) {
			return;
		}
		if (!p) {
			// @ts-expect-error TS(2322): Type 'HTMLElement | null' is not assignable to typ... Remove this comment to see the full error message
			p = w.parentElement;
			p.className = `${p.className} core-sticky-parent`;
		}
		const parentWidth = `${p.offsetWidth}px`;
		// @ts-expect-error TS(2531): Object is possibly 'null'.
		w.style.width = parentWidth;
		coreStickyElement.style.width = parentWidth;
		const { buffer } = this.props;
		const e = this.stickyElement.current; // element
		// Details for parent container like top, bottom and height
		const pTop = p.getBoundingClientRect().top + window.scrollY; // initial parent top, relative to document
		const pRect = p.getBoundingClientRect();
		const pHeight = Math.abs(pRect.bottom - pRect.top);
		const pBot = pTop + pHeight;

		// Details for element like top, bottom and height
		// @ts-expect-error TS(2531): Object is possibly 'null'.
		const eRect = e.getBoundingClientRect();
		// @ts-expect-error TS(2531): Object is possibly 'null'.
		const eTop = e.offsetTop;
		const eHeight = Math.abs(eRect.bottom - eRect.top);

		// Details for document like top, bottom and height
		const pageTop = window.pageYOffset;
		const pageBot = pageTop + window.innerHeight;
		const pageHeight = window.innerHeight;

		// When the sticky element is as big as the parent (no results case)
		if (pHeight <= eHeight) {
			this.addClass(e, '');
			this.scrollY = pageTop;
			return false;
		}

		// Get relative element bottom to check if element has reached the bottom of the parent container
		const eBotRelative =
			(eHeight <= pageHeight ? eHeight + pTop + buffer - pageHeight : 0) +
			pageBot;

		// Scrolling direction is down - cases
		if (pageTop > this.scrollY) {
			// When the element reaches the bottom of the parent container
			if (eBotRelative >= pBot) {
				if (this.hasClass(e, 'core-sticky-absolute-bottom')) {
					this.addClass(
						e,
						'core-sticky-trans core-sticky-absolute-top core-sticky-absolute-bottom',
					);
				} else {
					this.addClass(
						e,
						'core-sticky-absolute-top core-sticky-absolute-bottom',
					);
				}
				this.addTop(e, pHeight - eHeight);
				// When the element touches the page top, make it fixed to the viewport
			} else if (eHeight + pTop + buffer <= pageHeight) {
				if (this.hasClass(e, 'core-sticky-absolute-top')) {
					this.addClass(e, 'core-sticky-fixed-top');
					this.addTop(e, pTop + buffer);
				} else {
					this.addClass(e, 'core-sticky-trans core-sticky-fixed-top');
					this.addTop(e, pTop + buffer);
				}
				// When the element was fixed to top and now has to scroll with the page (eHeight > pageHeight)
			} else if (
				this.hasClass(e, 'core-sticky-fixed-top') &&
				eHeight > pageHeight
			) {
				this.addClass(e, 'core-sticky-absolute-top');
				this.addTop(e, pageTop + buffer);
				// When scrolling on element it reaches the bottom of element, make it sticky to bottom
			} else if (eRect.bottom <= pageHeight && pBot >= pageBot) {
				if (this.hasClass(e, 'core-sticky-absolute-bottom')) {
					this.addClass(e, 'core-sticky-fixed-bottom');
					this.addTop(e, eRect.top);
				} else if (this.hasClass(e, 'core-sticky-absolute-top')) {
					this.addClass(e, 'core-sticky-fixed-bottom');
					this.addTop(e, pageHeight - eHeight);
				} else {
					this.addClass(
						e,
						'core-sticky-trans core-sticky-fixed-bottom',
					);
					this.addTop(e, pageHeight - eHeight);
				}
			}
			// Scrolling direction is up - cases
			// When page top reaches the element top, make element sticky to the page top
		} else if (pageTop + pTop + buffer <= eTop + pTop) {
			this.addClass(e, 'core-sticky-fixed-top');
			this.addTop(e, pTop + buffer);
			// When element was sticky to bottom of page, make it scrollable by giving it absolute positioning
		} else if (this.hasClass(e, 'core-sticky-fixed-bottom')) {
			this.addClass(e, 'core-sticky-fixed-bottom');
			this.addClass(e, 'core-sticky-absolute-top');
			this.addTop(e, pageTop + eRect.top - pTop);
			// This case is there when the element size increase dynamically and on scroll it should again stick to bottom
		} else if (eBotRelative >= pBot) {
			if (this.hasClass(e, 'core-sticky-absolute-bottom')) {
				this.addClass(
					e,
					'core-sticky-trans core-sticky-absolute-top core-sticky-absolute-bottom',
				);
			}
			this.addTop(e, pHeight - eHeight);
		}

		// When scrolling has reached completely top
		if (pageTop <= Math.abs(buffer)) {
			this.addClass(e, 'core-sticky-absolute-top');
			this.addTop(e, '');
		}
		this.scrollY = pageTop;
		return true;
	};

	addClass = (el: any, c: any) => {
		el.className = `core-sticky-element ${c}`; // eslint-disable-line no-param-reassign
	};

	addTop = (el: any, top: any) => {
		if (!isNaN(parseFloat(top)) && isFinite(top)) {
			el.style.top = `${top}px`; // eslint-disable-line no-param-reassign
		} else {
			el.style.top = ''; // eslint-disable-line no-param-reassign
		}
	};

	hasClass = (el: any, c: any) => el.className.indexOf(c) > -1;

	deinitializeSticky = () => {
		if (!document) {
			return;
		}

		document.removeEventListener('scroll', this.stickyScrollHandler);
		const w = this.stickyWrapper.current;
		if (w) {
			w.style.width = '';
		}
	};

	render() {
		return (
			<CoreStickyWrapper
				className='core-sticky-wrapper'
				ref={this.stickyWrapper}
			>
				<div className='core-sticky-element' ref={this.stickyElement}>
					{this.props.children}
					<div />
				</div>
			</CoreStickyWrapper>
		);
	}
}

export default Sticky;
