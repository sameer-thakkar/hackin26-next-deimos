import React from 'react';
import { Link, withRouter } from 'react-router';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import UrlUtils from 'Utils/urlUtils';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import EmbedSvg from 'Components/core/common/embedSVG';
import { getExperimentVariables } from 'Utils/experiments/experimentUtils';
import { EXPERIMENTS } from 'Constants/experiments';
import StateUtils from 'Utils/stateUtils';
import footerSvg from '../../../../static/svg/footer';

class FooterElements extends React.Component {
	static propTypes = {
		location: PropTypes.object.isRequired,
		host: PropTypes.string.isRequired,
		currentPage: PropTypes.string.isRequired,
		citiesMap: PropTypes.object,
		currentCityCode: PropTypes.string,
	};

	state = {
		showSearchInFooter: false,
	};

	componentDidMount() {
		const { showSearchInFooter } = getExperimentVariables(
			EXPERIMENTS.MOBILE_NAVIGATION_EXPERIMENT,
		);
		this.setState({ showSearchInFooter });
	}

	getLogoClickUrl = () => {
		const { currentCityCode } = this.props;
		if (currentCityCode) {
			return `/cities/${UrlUtils.getWebPathString(currentCityCode)}`;
		}
		return '/';
	};

	switchActiveTab = e => {
		const activeTabClassName = 'active-tab';
		const currentActiveTab = this.footerNode.current.querySelector(
			`.${activeTabClassName}`,
		);
		if (currentActiveTab) {
			currentActiveTab.classList.remove(activeTabClassName);
		}
		e.currentTarget.classList.add(activeTabClassName);
	};

	footerNode = React.createRef();

	render() {
		return (
			<div className='mobile-footer' ref={this.footerNode}>
				<Link
					className={'tile block tab-feed'}
					to={this.getLogoClickUrl('cities')}
					title='Explore'
					onClick={this.switchActiveTab}
				>
					<div className='icon'>
						<EmbedSvg path={footerSvg} symbolID='explore' />
					</div>
					<div className='text'>
						<LSpan id='tabBarExploreCurrentCity'>
							{strings.FOOTER.HEADING.EXPLORE}
						</LSpan>
					</div>
				</Link>
				<Link
					className={'tile block tab-search-icon'}
					to='/profile'
					title={strings.FOOTER.HEADING.ACCOUNT}
					onClick={this.switchActiveTab}
				>
					<div className='icon'>
						<EmbedSvg path={footerSvg} symbolID='account' />
					</div>
					<div className='text'>
						<LSpan id='tabBarExploreCurrentCity'>
							{strings.FOOTER.HEADING.ACCOUNT}
						</LSpan>
					</div>
				</Link>
			</div>
		);
	}
}

const mapStateToProps = state => ({
	host: StateUtils.getHost(state),
	currentPage: StateUtils.getCurrentPage(state),
	citiesMap: StateUtils.getCitiesMap(state),
	currentCityCode: StateUtils.getCurrentCityCode(state),
});

const Footer = withRouter(connect(mapStateToProps)(FooterElements));

export default Footer;
