import React from 'react';
import Logo from 'Containers/common/logo';
import PlatformUtils from 'Utils/platformUtils';
import Link from 'next/link';
import { strings } from 'Constants/strings';
import Conditional from '../conditional';
import { withRouter } from 'next/router';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';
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
					!doesCurrentRouteIncludeString(
						'post-covid-19-tourist-attractions-reopening',
						location,
					)
				}
			>
				<Link
					className={'track-attractions-link'}
					href={'/post-covid-19-tourist-attractions-reopening'}
					to={'/post-covid-19-tourist-attractions-reopening'}
				>
					<a className='item-link' rel='nofollow'>
						<div className='help-tracker-container'>
							<div className='tracker-circle' />
							<span className='tracker-text'>
								{
									strings.ATTRACTION_TRACKER_PAGE
										.TRACK_ATTRACTION
								}
							</span>
						</div>
					</a>
				</Link>
			</Conditional>
		</div>
	</div>
);

Header.propTypes = {
	location: PropTypes.object.isRequired,
};

export default withRouter(Header);
