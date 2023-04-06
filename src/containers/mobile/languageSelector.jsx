import React from 'react';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import withCookies from 'HOC/withCookies';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';
import SelectorModal from 'Components/mobile/selectorModal';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';
import { LANGUAGE_FLAGS } from 'Assets/svg/header/LanguageSelector';

import { getPageDataFromLocation } from 'Utils/appUtils';
import { filterPredicateFactory, getDecodedUrlSlugs } from 'Utils/gen';
import { getLocalizationLabels } from 'Utils/localizationUtils';
import { getCurrentPage } from 'Utils/stateUtils';
import {
	getApiString,
	getLocationObjectFromRouter,
	getStringifiedQueryFromObject,
} from 'Utils/urlUtils';

import { changeLanguage } from 'Actions/language';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

const LanguageSelectorStyled = styled.div`
	height: 100%;
	padding-top: 2.4rem;

	.selector-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 0 2.4rem;

		.close-icon {
			cursor: pointer;
		}
	}

	.select-language {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

class LanguageSelectorElements extends React.Component {
	static propTypes = {
		languageMap: PropTypes.array,
		location: PropTypes.object,
		paramLang: PropTypes.string,
		deactivateModal: PropTypes.func,
		cookies: PropTypes.object,
	};

	getSelectionList = paramLang =>
		this.props.languageMap.map(language => ({
			selectionText: language?.displayName,
			selectionCode: language?.code,
			selectionLink: this.getLanguageUrl(paramLang, language?.code),
			Icon: LANGUAGE_FLAGS[language.code],
		}));

	getLanguageHref = languageCode => {
		const {
			location: { pathname, query },
		} = this.props;
		const queryStr = getStringifiedQueryFromObject({
			...query,
			lang: languageCode,
		});
		return pathname.indexOf('[lang]') !== -1
			? `${pathname}?${queryStr}`
			: `/[lang]${pathname}?${queryStr}`;
	};

	getLanguageUrl = (paramLang = 'en', code) => {
		const { location, urlSlugsLanguageMap } = this.props;

		// If we have URl slug map, return URL Slug for particular language.
		// This is computed on backend.
		if (urlSlugsLanguageMap) {
			return urlSlugsLanguageMap?.[getApiString(code)];
		}

		const pathHasEnglishLangToken = location.href.indexOf('/en/') > -1;
		if (paramLang === 'en' && code !== 'en' && !pathHasEnglishLangToken) {
			return `/${code}${location.href}${location.search || ''}`;
		}

		// Refactor this block. This should be differently handled for entities.
		return `${location.href}${location.search || ''}`.replace(
			`/${paramLang}/`,
			`/${code}/`,
		);
	};

	changeLanguage = async languageCode => {
		const {
			paramLang,
			languageMap,
			isHeader,
			deactivateModal,
			location,
			onLanguageChange,
		} = this.props;
		if (paramLang !== languageCode) {
			const languageName = languageMap?.find(
				({ code }) => code === languageCode,
			)?.displayName;
			// download the new language file
			// set the strings
			const localizedStrings = await getLocalizationLabels({
				lang: languageCode,
			});

			strings.setContent({
				default: localizedStrings,
			});
			if (isHeader) {
				deactivateModal();
				onLanguageChange(languageCode);

				Router.replace(
					this.getLanguageHref(languageCode),
					this.getLanguageUrl(paramLang, languageCode),
				);
			} else {
				Router.replace(
					this.getLanguageHref(),
					this.getLanguageUrl(paramLang, languageCode),
				);
			}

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
			<LanguageSelectorStyled>
				<div className='selector-header'>
					<LSpan className='select-language'>
						{strings.SELECT_LANGUAGE}
					</LSpan>
					<CloseIcon
						className='close-icon'
						onClick={deactivateModal}
					/>
				</div>
				<SelectorModal
					className='language-selector'
					selection={paramLang || 'en'}
					selectionList={this.getSelectionList(paramLang)}
					onSelectionChange={this.changeLanguage}
					filterPredicate={filterPredicateFactory()}
					deactivateModal={deactivateModal}
					useAnchorTag={true}
				/>
			</LanguageSelectorStyled>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const languageMap = state?.languageStore?.languages || {};
	const { query, pathname, asPath } = ownProps.router;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const params = location.query;
	const pageData = getPageDataFromLocation(state, location);
	const currentPage = getCurrentPage(state);
	let urlSlugsLanguageMap = pageData && pageData?.urlSlugs;

	if (currentPage === PAGE_TYPE.CITY) {
		urlSlugsLanguageMap = getDecodedUrlSlugs(urlSlugsLanguageMap);
	}

	return {
		urlSlugsLanguageMap,
		languageMap,
		paramLang: params.lang,
		location,
	};
};

const mapDispatchToProps = dispatch => ({
	onLanguageChange: paramLang => {
		dispatch(changeLanguage({ code: paramLang }));
	},
});

const LanguageSelector = withCookies(
	withRouter(
		connect(mapStateToProps, mapDispatchToProps)(LanguageSelectorElements),
	),
);

export default LanguageSelector;
