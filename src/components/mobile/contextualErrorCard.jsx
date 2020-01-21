import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from 'Components/core/common/embedSVG';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

class ContextualErrorCard extends React.Component {
	static propTypes = {
		title: PropTypes.string,
		description: PropTypes.string,
		ctaText: PropTypes.string,
		onClickCta: PropTypes.func.isRequired,
		showCta: PropTypes.bool,
	};

	componentWillUnmount() {
		window.document.body.className = window.document.body.className.replace(
			/(?:\soverflow-hidden|overflow-hidden\s|^overflow-hidden)/,
			'',
		);
	}

	checkoutSvg = require('../../../static/svg/checkout.svg');

	render() {
		const { title, description, showCta, onClickCta, ctaText } = this.props;
		return (
			<div className='error-card-wrapper'>
				<div className='left'>
					<EmbedSvg path={this.checkoutSvg} symbolID='emoji-cry' />
				</div>
				<div className='right'>
					<LSpan className='title'>{title}</LSpan>
					<LSpan className='description'>{description}</LSpan>
					{showCta ? (
						<LSpan className='cta' onClick={onClickCta}>
							{ctaText}
						</LSpan>
					) : null}
				</div>
			</div>
		);
	}
}

export default ContextualErrorCard;
