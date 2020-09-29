import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Map } from 'immutable';
import EmbedSVG from 'Components/common/embedSVG';
import alertSVG from 'Static/svg/alert.svg';

class LanguageSelectorElements extends React.PureComponent {
	static propTypes = {
		languageMap: PropTypes.object,
		location: PropTypes.object,
		paramLang: PropTypes.string,
		onChange: PropTypes.func,
	};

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
					<a href={url} className='block core-language-link'>
						<span className='core-language-text'>
							{displayName}
						</span>
						<span className='core-language-check'>
							{current ? (
								<EmbedSVG
									path={alertSVG}
									symbolID='checkIcon'
								/>
							) : null}
						</span>
					</a>
				</li>
			);
		});
	}

	getLanguageUrl(paramLang = 'en', code) {
		const { location } = this.props;
		const pathHasEnglishLangToken = location.href.indexOf('/en/') > -1;
		if (paramLang === 'en' && code !== 'en' && !pathHasEnglishLangToken) {
			return `/${code}${location.href}`;
		}
		return `${location.href}`.replace(`/${paramLang}/`, `/${code}/`);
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
		paramLang: ownProps.paramLang,
	};
};

const LanguageSelector = connect(
	mapStateToProps,
	null,
)(LanguageSelectorElements);

export default LanguageSelector;
