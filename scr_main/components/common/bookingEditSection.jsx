import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from '../core/common/embedSVG';

class BookingEditSection extends React.PureComponent {
	static propTypes = {
		title: PropTypes.string.isRequired,
		subTitle: PropTypes.string,
		onEditClick: PropTypes.func,
	};

	constructor(props, context) {
		super(props, context);
		this.svg = require('static/svg/booking-page.svg');
	}

	handleClick = () => {
		if (this.props.onEditClick) {
			this.props.onEditClick();
		}
	};

	render() {
		return (
			<div className='booking-edit-section' onClick={this.handleClick}>
				<EmbedSvg
					className='svg-go-back'
					path={this.svg}
					symbolID='long-right-arrow'
				/>
				<div className='booking-edit-section-info'>
					<div className='booking-edit-section-title'>
						<span>{this.props.title}</span>
					</div>
					{this.props.subTitle ? (
						<div className='booking-edit-section-sub-title'>
							<span>{this.props.subTitle}</span>
						</div>
					) : null}
				</div>
			</div>
		);
	}
}

export default BookingEditSection;
