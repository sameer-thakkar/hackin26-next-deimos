import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import EmbedSvg from 'Components/common/embedSVG';
import { strings } from 'Constants/strings';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import FeedPageSvg from 'Static/svg/feed-page.svg';

class ViewAllLink extends React.Component {
	constructor(props, context) {
		super(props, context);
		this.state = {
			hover: false,
		};

		this.arrowSvg = require('Static/svg/feed-page.svg');
	}

	render() {
		const { to, target, href } = this.props;
		return (
			<Link prefetch={false} href={href} as={to}>
				<a
					className='view-all-link'
					rel='noopener noreferrer'
					target={target}
				>
					<div className='view-all-link-container'>
						<LSpan className='view-all-link-text'>
							{strings.CMN_SEE_ALL}
						</LSpan>
						<EmbedSvg path={FeedPageSvg} symbolID='chevron-right' />
					</div>
				</a>
			</Link>
		);
	}
}

ViewAllLink.propTypes = {
	to: PropTypes.string.isRequired,
	target: PropTypes.string,
	href: PropTypes.string,
};

ViewAllLink.defaultProps = {
	target: '_blank',
};

export default ViewAllLink;
