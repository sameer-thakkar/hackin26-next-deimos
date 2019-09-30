import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Cookies, withCookies } from 'react-cookie';
import { Map } from 'immutable';
import EmbedSVG from './embedSVG';

class LanguageSelectorElements extends React.PureComponent {
	static propTypes = {
		languageMap: PropTypes.object,
		location: PropTypes.object,
		paramLang: PropTypes.string,
		onChange: PropTypes.func,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	constructor(props) {
		super(props);
		this.alertSVG = require('Static/svg/alert.svg');
	}

	getAllLanguages() {
		const { languageMap, paramLang } = this.props;
		const currentLanguageCode = paramLang || 'en';

		return languageMap.valueSeq().map(language => {
			const { code, displayName } = language;
			const current = currentLanguageCode === code;
			const url = this.getLanguageUrl(paramLang, code);
			return (
				<li
					key={code}
					className={`core-language ${
						current ? 'core-language-current' : ''
					}`}
				>
					<a
						onClick={() => (window.location = url)}
						href={url}
						className='block core-language-link'
					>
						<span className='core-language-text'>
							{displayName}
						</span>
						<span className='core-language-check'>
							{current ? (
								<EmbedSVG
									path={this.alertSVG}
									symbolID='checkIcon'
								/>
							) : null}
						</span>
					</a>
				</li>
			);
		});
	}

	getLanguageUrl(paramLang, code) {
		const { location } = this.props;
		if (paramLang) {
			return `${location.pathname}${location.search}`.replace(
				`/${paramLang}/`,
				`/${code}/`,
			);
		}
		return `/${code}${location.pathname}${location.search}`;
	}

	render() {
		return (
			<div className='language-selector'>
				<div className='sub-heading'>
					<span>Language:</span>
				</div>
				<ul className='core-language-list'>{this.getAllLanguages()}</ul>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const languageMap =
		state.getIn(['languageStore', 'languageMap']) || new Map();

	return {
		languageMap,
		paramLang: ownProps.params.lang,
		location: ownProps.location,
	};
};

const LanguageSelector = withRouter(
	connect(
		mapStateToProps,
		null,
	)(LanguageSelectorElements),
);

export default withCookies(LanguageSelector);
