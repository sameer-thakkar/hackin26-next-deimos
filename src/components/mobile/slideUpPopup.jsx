import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import SelectScreenPopupHeader from 'Components/mobile/popupHeader';
import colors from 'Static/typography/colors';

const SliderPopupContainer = styled.div`
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	display: flex;
	flex-direction: column;
	z-index: 999;
	visibility: hidden;

	.slideup-popup-content {
		display: flex;
		flex-direction: column;
		background: ${colors.WHITE};
	}

	&.slideup-popup-show {
		visibility: visible;

		.slideup-popup-background,
		.slideup-popup-slide-body {
			opacity: 1;
		}
	}
`;

const SlideupPopupContentWrapper = styled.div`
	height: 80%;
	bottom: 0;
	position: absolute;
	width: 100%;
	background: ${colors.WHITE};
	padding-bottom: 6em;
	overflow-y: scroll;

	&.full-width {
		height: 100%;
	}

	.slideup-popup-slide-body {
		background: ${colors.WHITE};
		display: flex;
		width: 100%;
		position: relative;
		flex-direction: column;
		margin-top: auto;
		overflow-y: scroll;
		-webkit-overflow-scrolling: touch;
	}
`;

const SliderPopupBackground = styled.div`
	position: absolute;
	height: 100%;
	width: 100%;
	background-color: rgba(0, 0, 0, 0.7);
	opacity: 0;
	transition: 200ms linear;
`;

class SlideUpPopup extends React.Component {
	componentDidMount() {
		this.toggleBodyOverflow(false);
	}

	componentWillUnmount() {
		this.toggleBodyOverflow(true);
	}

	closeClickEvent = () => {
		const { onClose } = this.props;
		this.toggleBodyOverflow(true);
		if (onClose) onClose();
	};

	toggleBodyOverflow = overflow => {
		if (!overflow) {
			window.document.body.className +=
				window.document.body.className === ''
					? 'overflow-hidden'
					: ' overflow-hidden';
		} else if (overflow) {
			window.document.body.className = window.document.body.className.replace(
				/(?:\soverflow-hidden|overflow-hidden\s|^overflow-hidden)/,
				'',
			);
		}
	};

	render() {
		const { visible, heading, children, isFullWidthSlider } = this.props;
		return (
			<SliderPopupContainer
				className={`slideup-popup-container ${
					visible ? 'slideup-popup-show' : ''
				}`}
			>
				<SliderPopupBackground
					className='slideup-popup-background'
					onClick={this.closeClickEvent}
				/>
				<SlideupPopupContentWrapper
					className={`slideup-popup-content-wrapper ${
						isFullWidthSlider ? 'full-width' : ''
					}`}
				>
					<SelectScreenPopupHeader
						onClose={this.closeClickEvent}
						heading={heading}
						isFullWidthSlider={isFullWidthSlider}
					/>
					<div className='slideup-popup-slide-body'>{children}</div>
				</SlideupPopupContentWrapper>
			</SliderPopupContainer>
		);
	}
}

SlideUpPopup.propTypes = {
	children: PropTypes.object,
	heading: PropTypes.string,
	visible: PropTypes.bool,
	onClose: PropTypes.func,
	isFullWidthSlider: PropTypes.bool,
};

export default SlideUpPopup;
