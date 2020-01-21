import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { browserHistory, withRouter } from 'react-router';
import { Cookies, withCookies } from 'react-cookie';
import { fromJS, Map } from 'immutable';
import SelectionListItem from 'Models/selectionListItem';
import SelectorModal from 'Components/core/mobile/selectorModal';
import Gen from 'Utils/gen';
import { notify } from 'Utils/notify';
import { strings } from 'Constants/strings';

class LanguageSelectorElements extends React.PureComponent {
	static propTypes = {
		languageMap: PropTypes.object,
		location: PropTypes.object,
		paramLang: PropTypes.string,
		deactivateModal: PropTypes.func,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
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

	getLanguageUrl = (paramLang, code) => {
		const { location } = this.props;
		if (paramLang) {
			return `${location.pathname}${location.search}`.replace(
				`/${paramLang}/`,
				`/${code}/`,
			);
		}
		return `/${code}${location.pathname}${location.search}`;
	};

	changeLanguage = languageCode => {
		const { paramLang, languageMap } = this.props;
		if (paramLang !== languageCode) {
			const { displayName: languageName } = languageMap.get(languageCode);
			browserHistory.replace(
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

	return {
		languageMap,
		paramLang: ownProps.params.lang,
		location: ownProps.location,
	};
};

const LanguageSelector = withCookies(
	withRouter(
		connect(
			mapStateToProps,
			null,
		)(LanguageSelectorElements),
	),
);

export default LanguageSelector;
