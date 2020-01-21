import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router';
import EmbedSvg from '../core/common/embedSVG';
import { strings } from 'Constants/strings';
import LSpan from '../core/common/localizedTags/localizedSpan';

class ViewAllLink extends React.Component {
	constructor(props, context) {
		super(props, context);
		this.state = {
			hover: false,
		};

		this.arrowSvg = require('../../../static/svg/feed-page.svg');
	}

	render() {
		const { to, target } = this.props;
		return (
			<Link
				className='view-all-link'
				to={to}
				rel='noopener noreferrer'
				target={target}
			>
				<div className='view-all-link-container'>
					<LSpan className='view-all-link-text'>
						{strings.CMN_VIEW_ALL}
					</LSpan>
					<EmbedSvg
						className='view-all-link-arrow'
						path={this.arrowSvg}
						symbolID='long-right-arrow'
					/>
				</div>
			</Link>
		);
	}
}

ViewAllLink.propTypes = {
	to: PropTypes.string.isRequired,
	target: PropTypes.string,
};

ViewAllLink.defaultProps = {
	target: '_blank',
};

export default ViewAllLink;
