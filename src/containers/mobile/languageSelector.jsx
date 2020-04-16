import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import { fromJS, Map } from 'immutable';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import SelectionListItem from 'Models/selectionListItem';
import SelectorModal from 'Components/core/mobile/selectorModal';
import Gen from 'Utils/gen';
import { notify } from 'Components/core/common/notify';
import { strings } from 'Constants/strings';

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
				return new SelectionListItem(
					fromJS({
						selectionText: displayName,
						selectionCode: code,
					}),
				);
			});
	};

	getLanguageHref = () => {
		const { location } = this.props;
		return location.pathname.indexOf('[lang]') !== -1
			? location.pathname
			: `/[lang]${location.pathname}`;
	};

	getLanguageUrl = (paramLang, code) => {
		const { location } = this.props;
		if (paramLang) {
			return `${location.href}${location.search}`.replace(
				`/${paramLang}/`,
				`/${code}/`,
			);
		}
		return `/${code}${location.href}${location.search}`;
	};

	changeLanguage = languageCode => {
		const {
			paramLang,
			languageMap,
			location: { pathname, query, asPath },
		} = this.props;
		if (paramLang !== languageCode) {
			const { displayName: languageName } = languageMap.get(languageCode);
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
				filterPredicate={Gen.filterPredicateFactory()}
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
