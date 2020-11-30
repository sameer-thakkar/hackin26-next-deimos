import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List } from 'immutable';
import { CheckIconSvg } from 'Assets/svg/alert';
import { strings } from 'Constants/strings';
import LSpan from 'Components/common/localizedTags/localizedSpan';

class LanguageSelectorElements extends React.PureComponent {
	static propTypes = {
		languages: PropTypes.array,
		location: PropTypes.object,
		paramLang: PropTypes.string,
		onChange: PropTypes.func,
	};

	getAllLanguages() {
		const { languages, paramLang } = this.props;
		const currentLanguageCode = paramLang || 'en';
		return languages.map(language => {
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
							{current ? <CheckIconSvg /> : null}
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
					<LSpan>{strings.LANGUAGE}:</LSpan>
				</div>
				<ul className='core-language-list'>{this.getAllLanguages()}</ul>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const languages = state.getIn(['languageStore', 'languages']) || new List();
	return {
		languages,
		paramLang: ownProps.paramLang,
	};
};

const LanguageSelector = connect(
	mapStateToProps,
	null,
)(LanguageSelectorElements);

export default LanguageSelector;
