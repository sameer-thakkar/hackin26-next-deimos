import React from 'react';
import PropTypes from 'prop-types';

import { EmojiCrySvg } from 'Assets/svg/checkout';

import LSpan from '../common/localizedTags/localizedSpan';

class ContextualErrorCard extends React.Component {
	static propTypes = {
		title: PropTypes.string,
		description: PropTypes.string,
		ctaText: PropTypes.string,
		onClickCta: PropTypes.func,
		showCta: PropTypes.bool,
	};

	componentWillUnmount() {
		window.document.body.className = window.document.body.className.replace(
			/(?:\soverflow-hidden|overflow-hidden\s|^overflow-hidden)/,
			'',
		);
	}

	render() {
		const { title, description, showCta, onClickCta, ctaText } = this.props;
		return (
			<div className='error-card-wrapper'>
				<div className='left'>
					<EmojiCrySvg />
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
