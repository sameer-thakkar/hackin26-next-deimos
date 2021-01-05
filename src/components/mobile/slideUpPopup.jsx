import React from 'react';
import PropTypes from 'prop-types';
import SelectScreenPopupHeader from './popupHeader';
import Conditional from '../common/conditional';
import InformationalBanner from '../common/informationalBanner';
import { INFORMATION_BANNER_TYPE } from 'Constants/constants';

class SlideUpPopup extends React.PureComponent {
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
		const {
			visible,
			heading,
			children,
			isFullWidthSlider,
			isSingleVariantDiscountedFuture,
		} = this.props;
		return (
			<div
				className={`slideup-popup-container ${
					visible ? 'slideup-popup-show' : ''
				}`}
			>
				<div
					className='slideup-popup-background'
					onClick={this.closeClickEvent}
				/>
				<div
					className={`slideup-popup-content-wrapper ${
						isFullWidthSlider ? 'full-width' : ''
					}`}
				>
					<Conditional if={isSingleVariantDiscountedFuture}>
						<InformationalBanner
							type={INFORMATION_BANNER_TYPE.DISCOUNTED_FUTURES}
							isSingleVariantDiscountedFuture={isFullWidthSlider}
						/>
					</Conditional>
					<SelectScreenPopupHeader
						onClose={this.closeClickEvent}
						heading={heading}
						isFullWidthSlider={isFullWidthSlider}
					/>
					<div className='slideup-popup-slide-body'>{children}</div>
				</div>
			</div>
		);
	}
}

SlideUpPopup.propTypes = {
	children: PropTypes.object.isRequired,
	heading: PropTypes.string.isRequired,
	visible: PropTypes.bool.isRequired,
	onClose: PropTypes.func.isRequired,
	isFullWidthSlider: PropTypes.bool,
};

export default SlideUpPopup;
