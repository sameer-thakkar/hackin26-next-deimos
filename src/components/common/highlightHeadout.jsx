import React from 'react';
import PropTypes from 'prop-types';
import EmbedSVG from '../core/common/embedSVG';

class HighlightHeadout extends React.Component {
	static propTypes = {
		className: PropTypes.string,
	};

	constructor(props) {
		super(props);
		this.highlightSVG = require('../../../static/svg/highlight-headout.svg');
	}

	render() {
		const { className } = this.props;
		return (
			<div
				className={
					className
						? `${className} highlight-headout-section`
						: 'highlight-headout-section'
				}
			>
				<div className='content-wrap'>
					<div className='items-wrapper'>
						<div className='one-item'>
							<div className='top-part'>
								<div className='svg-image'>
									<EmbedSVG
										path={this.highlightSVG}
										symbolID='best-prices'
									/>
								</div>
								<div className='title'>Best Prices</div>
							</div>
							<div className='description'>
								Our partnerships ensure you get the lowest
								prices, right up to the very last minute.
							</div>
						</div>
						<div className='one-item'>
							<div className='top-part'>
								<div className='svg-image'>
									<EmbedSVG
										path={this.highlightSVG}
										symbolID='curated-deals'
									/>
								</div>
								<div className='title'>Curated Deals</div>
							</div>
							<div className='description'>
								Our local team of experts constantly update each
								collection with the best events and activities.
							</div>
						</div>
						<div className='one-item'>
							<div className='top-part'>
								<div className='svg-image'>
									<EmbedSVG
										path={this.highlightSVG}
										symbolID='secure'
									/>
								</div>
								<div className='title'>100% Secure</div>
							</div>
							<div className='description'>
								We accept all major credit and debit cards with
								guaranteed 256-bit SSL security.
							</div>
						</div>
						<div className='one-item'>
							<div className='top-part'>
								<div className='svg-image'>
									<EmbedSVG
										path={this.highlightSVG}
										symbolID='support'
									/>
								</div>
								<div className='title'>24x7 Support</div>
							</div>
							<div className='description'>
								Have a question? Live chat with a representative
								or give us a call at: <br />
								347-897-0100.
							</div>
						</div>
					</div>
				</div>
			</div>
		);
	}
}

export default HighlightHeadout;
