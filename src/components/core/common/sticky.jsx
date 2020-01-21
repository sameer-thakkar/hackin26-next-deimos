import React from 'react';
import PropTypes from 'prop-types';

class Sticky extends React.Component {
	componentDidMount = () => {
		this.initializeSticky();
		this.scrollY = 0;
	};

	componentDidUpdate = () => {
		this.mockScroll();
	};

	componentWillUnmount = () => {
		this.deinitializeSticky();
	};

	stickyWrapper = React.createRef();
	stickyElement = React.createRef();

	// debounce logic to reset scroll on change
	mockScroll = () => {
		if (this.timer) {
			clearTimeout(this.timer);
		}
		this.timer = setTimeout(() => {
			window.scroll(window.scrollX, window.scrollY - 2);
			setTimeout(() => {
				window.scroll(window.scrollX, window.scrollY + 2);
			}, 1);
			this.timer = null;
		}, 200);
	};

	initializeSticky = () => {
		const w = this.stickyWrapper.current; // wrapper
		let p = document
			? document.getElementsByClassName('core-sticky-parent')[0]
			: null; // parent

		const coreStickyElement = document.querySelector(
			'.core-sticky-element',
		);
		if (!p) {
			p = w.parentElement;
			p.className = `${p.className} core-sticky-parent`;
			w.style.width = `${p.offsetWidth}px`;
			coreStickyElement.style.width = `${p.offsetWidth}px`;
		}
		const parentWidth = `${p.offsetWidth}px`;
		w.style.width = parentWidth;
		coreStickyElement.style.width = parentWidth;
		this.eventListener();
	};

	eventListener = () => {
		if (!document || !window) return;
		window.scroll(0, 0); // needed to get initial parent top
		document.addEventListener('scroll', this.stickyScrollHandler);
	};

	stickyScrollHandler = () => {
		const { buffer } = this.props;
		const e = this.stickyElement.current; // element
		const p = this.stickyWrapper.current.parentElement; // parent
		// Details for parent container like top, bottom and height
		const pTop = p.getBoundingClientRect().top + window.scrollY; // initial parent top, relative to document
		const pRect = p.getBoundingClientRect();
		const pHeight = Math.abs(pRect.bottom - pRect.top);
		const pBot = pTop + pHeight;

		// Details for element like top, bottom and height
		const eRect = e.getBoundingClientRect();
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

	addClass = (el, c) => {
		el.className = `core-sticky-element ${c}`; // eslint-disable-line no-param-reassign
	};

	addTop = (el, top) => {
		if (!isNaN(parseFloat(top)) && isFinite(top)) {
			el.style.top = `${top}px`; // eslint-disable-line no-param-reassign
		} else {
			el.style.top = ''; // eslint-disable-line no-param-reassign
		}
	};

	hasClass = (el, c) => el.className.indexOf(c) > -1;

	deinitializeSticky = () => {
		if (!document) return;
		document.removeEventListener('scroll', this.stickyScrollHandler);
		const w = this.stickyWrapper.current;
		if (w) {
			w.style.width = '';
		}
	};

	render() {
		return (
			<div className='core-sticky-wrapper' ref={this.stickyWrapper}>
				<div className='core-sticky-element' ref={this.stickyElement}>
					{this.props.children}
					<div />
				</div>
			</div>
		);
	}
}

Sticky.propTypes = {
	children: PropTypes.node,
	buffer: PropTypes.number,
};

Sticky.defaultProps = {
	buffer: 0,
};

export default Sticky;
