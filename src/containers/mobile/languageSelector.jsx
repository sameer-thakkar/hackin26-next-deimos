import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import { fromJS, Map } from 'immutable';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import SelectorModal from 'Components/mobile/selectorModal';
import { filterPredicateFactory } from 'Utils/gen';
import { notify } from 'Components/common/notify';
import { strings } from 'Constants/strings';
import { getLocalizationLabels } from 'Utils/localizationUtils';

class LanguageSelectorElements extends React.PureComponent {
	static propTypes = {
		languageMap: PropTypes.object,
		location: PropTypes.object,
		paramLang: PropTypes.string,
		deactivateModal: PropTypes.func,
		cookies: PropTypes.object.isRequired,
	};

	getSelectionList = () => {
		const { languageMap } = this.props;
		return languageMap
			.valueSeq()
			.toJS()
			.map(language => {
				const { code, displayName } = language;
				return fromJS({
					selectionText: displayName,
					selectionCode: code,
				});
			});
	};

	getLanguageHref = () => {
		const { location } = this.props;
		return location.pathname.indexOf('[lang]') !== -1
			? location.pathname
			: `/[lang]${location.pathname}`;
	};

	getLanguageUrl = (paramLang = 'en', code) => {
		const { location } = this.props;
		const pathHasEnglishLangToken = location.href.indexOf('/en/') > -1;
		if (paramLang === 'en' && code !== 'en' && !pathHasEnglishLangToken) {
			return `/${code}${location.href}`;
		}

		// Refactor this block. This should be differently handled for entities.
		return `${location.href}`.replace(`/${paramLang}/`, `/${code}/`);
	};

	changeLanguage = async languageCode => {
		const { paramLang, languageMap } = this.props;
		if (paramLang !== languageCode) {
			const { displayName: languageName } = languageMap.get(languageCode);
			// download the new language file
			// set the strings
			const localizedStrings = await getLocalizationLabels({
				lang: languageCode,
			});

			strings.setContent({
				default: localizedStrings,
			});

			Router.replace(
				this.getLanguageHref(),
				this.getLanguageUrl(paramLang, languageCode),
			);

			notify.showConfirmation(
				strings.formatString(
					strings.SELECTOR_MODAL.LANGUAGE_CHANGE,
					languageName,
				),
				3000,
			);
		}
	};

	render() {
		const { paramLang, deactivateModal } = this.props;
		return (
			<SelectorModal
				className='language-selector'
				selection={paramLang || 'en'}
				selectionList={this.getSelectionList()}
				onSelectionChange={this.changeLanguage}
				filterPredicate={filterPredicateFactory()}
				deactivateModal={deactivateModal}
			/>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const languageMap =
		state.getIn(['languageStore', 'languageMap']) || new Map();
	const { query, pathname, asPath } = ownProps.router;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const params = location.query;
	return {
		languageMap,
		paramLang: params.lang,
		location,
	};
};

const LanguageSelector = withCookies(
	withRouter(connect(mapStateToProps, null)(LanguageSelectorElements)),
);

export default LanguageSelector;
