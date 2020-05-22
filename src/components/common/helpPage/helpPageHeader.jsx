import React from 'react';
import Logo from 'Containers/common/logo';
import PlatformUtils from 'Utils/platformUtils';
import { Link } from 'react-router';
import { strings } from 'Constants/strings';
import Conditional from 'Components/core/common/conditional';
import { withRouter } from 'next/router';
import { doesCurrentRouteIncludesString } from 'Utils/urlUtils';
import PropTypes from 'prop-types';

const Header = ({ router: location }) => (
	<div id='help-page-header'>
		<div className='help-page-header'>
			<div
				id={`header-logo-section${
					PlatformUtils.isDesktop() ? '' : '-mobile'
				}`}
			>
				<Logo clickUrl={'/'} whitewash={false} />
			</div>
			<Conditional
				if={
					!doesCurrentRouteIncludesString(
						'attractions-tracker',
						location,
					)
				}
			>
				<Link
					className={'track-attractions-link'}
					href={'/help/attractions-tracker'}
					to={'/help/attractions-tracker'}
				>
					<div className='help-tracker-container'>
						<div className='tracker-circle' />
						<span className='tracker-text'>
							{strings.ATTRACTION_TRACKER_PAGE.TRACK_ATTRACTION}
						</span>
					</div>
				</Link>
			</Conditional>
		</div>
	</div>
);

Header.propTypes = {
	location: PropTypes.object.isRequired,
};

export default withRouter(Header);
