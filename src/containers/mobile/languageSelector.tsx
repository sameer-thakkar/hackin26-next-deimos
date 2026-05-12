import React from 'react';
import { connect } from 'react-redux';
import type { NextRouter } from 'next/router';
import Router, { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import { withZustandStore } from 'Zustand/hocs/withZustandStore';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import withCookies from 'HOC/withCookies';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';
import SelectorModal from 'Components/mobile/selectorModal';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { getPageDataFromLocation } from 'Utils/appUtils';
import { filterPredicateFactory } from 'Utils/gen';
import { getCurrentLanguageCode, getHost } from 'Utils/stateUtils';
import {
	getApiString,
	getLocationObjectFromRouter,
	getPathLanguageCode,
	getStringifiedQueryFromObject,
} from 'Utils/urlUtils';
import { selectCityLookupContext } from 'Utils/zustandUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { changeLanguage } from 'Actions/language';

import { BLOCKED_QUERY_PARAMS } from 'Constants/url';

import TYPE_LABELS from 'Static/typography/labels';

const LanguageSelectorStyled = styled.div`
	height: 100%;
	padding-top: 1.5rem;
	padding-bottom: 1rem;

	.selector-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 0 1.5rem;

		.close-icon {
			cursor: pointer;
		}
	}

	.select-language {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

type LanguageSelectorElementsProps = {
	languageMap?: any[];
	location?: any;
	paramLang?: string;
	languageCode?: string;
	routeLanguageCode?: string | null;
	deactivateModal?: (...args: any[]) => any;
	cookies?: any;
	host?: string;
	router?: NextRouter;
	urlSlugsLanguageMap?: Record<string, string>;
	intl: TIntlAdapter;
};

class LanguageSelectorElements extends React.Component<LanguageSelectorElementsProps> {
	replaceLanguagePrefix = (pathWithSearch: string, from: string, to = '') => {
		const updatedPath = pathWithSearch.replace(
			new RegExp(`^/${from}(?=/|$)`),
			to,
		);

		return updatedPath || '/';
	};

	getSelectionList = (paramLang: any) =>
		this.props?.languageMap?.map(language => ({
			selectionText: language?.displayName,
			selectionCode: language?.code,
			selectionLink: this.getLanguageUrl(paramLang, language?.code),
		}));

	getLanguageHref = () => {
		const {
			location: { pathname, query },
		} = this.props;
		// Exclude `lang` from the query string — it's a path param resolved
		// from the `as` URL by Next.js.  Including it in the href leaks
		// `?lang=…` into the browser URL on navigation.
		const { lang: _existingLang, ...restQuery } = query;
		const queryStr = getStringifiedQueryFromObject(restQuery);
		const base =
			pathname.indexOf('[lang]') !== -1 ? pathname : `/[lang]${pathname}`;
		return queryStr ? `${base}?${queryStr}` : base;
	};

	// @ts-expect-error TS(7006): Parameter 'code' implicitly has an 'any' type.
	getLanguageUrl = (paramLang = 'en', code) => {
		const { host, location, urlSlugsLanguageMap } = this.props;
		const url = new URL('https://' + host + location?.asPath);

		BLOCKED_QUERY_PARAMS.forEach(q => url.searchParams.delete(q));
		// lang is a path param, never a query param — strip if present
		url.searchParams.delete('lang');

		// If we have URl slug map, return URL Slug for particular language.
		// This is computed on backend
		if (urlSlugsLanguageMap) {
			const urlSlug = urlSlugsLanguageMap?.[getApiString(code)];
			if (urlSlug) {
				return urlSlug + url.search;
			}
		}

		const pathWithSearch = url.pathname + url.search;
		const pathHasEnglishLangToken = location.href.indexOf('/en/') > -1;
		if (code === 'en') {
			if (paramLang !== 'en') {
				return this.replaceLanguagePrefix(pathWithSearch, paramLang);
			}

			if (pathHasEnglishLangToken) {
				return this.replaceLanguagePrefix(pathWithSearch, 'en');
			}

			return pathWithSearch;
		}

		if (paramLang === 'en' && code !== 'en' && !pathHasEnglishLangToken) {
			return `/${code}${pathWithSearch}`;
		}

		// Refactor this block. This should be differently handled for entities.
		return this.replaceLanguagePrefix(
			pathWithSearch,
			paramLang,
			`/${code}`,
		);
	};

	changeLanguage = (languageCode: any) => {
		const {
			paramLang,
			languageCode: currentLanguageCode,
			routeLanguageCode,
			languageMap,
			// @ts-expect-error TS(2339): Property 'isHeader' does not exist on type 'Readon... Remove this comment to see the full error message
			isHeader,
			deactivateModal,
			// @ts-expect-error TS(2339): Property 'onLanguageChange' does not exist on type... Remove this comment to see the full error message
			onLanguageChange,
			intl,
		} = this.props;
		const selectedLanguageCode =
			routeLanguageCode || paramLang || currentLanguageCode || 'en';
		if (selectedLanguageCode !== languageCode) {
			const languageName = languageMap?.find(
				({ code }) => code === languageCode,
			)?.displayName;
			if (isHeader) {
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				deactivateModal();
				onLanguageChange(languageCode);
			}

			Router.replace(
				this.getLanguageHref(),
				this.getLanguageUrl(selectedLanguageCode, languageCode),
			);

			notify.showConfirmation({
				text: intl.formatMessage(
					'SELECTOR_MODAL.LANGUAGE_CHANGE',
					languageName ?? '',
				),
				timeout: 3000,
				position: 'top',
			});
		}
	};

	render() {
		const {
			paramLang,
			languageCode,
			routeLanguageCode,
			deactivateModal,
			intl,
		} = this.props;
		const selectedLanguageCode =
			routeLanguageCode || paramLang || languageCode || 'en';
		return (
			<LanguageSelectorStyled>
				<div className='selector-header'>
					<LSpan className='select-language'>
						{intl.t('SELECT_LANGUAGE')}
					</LSpan>
					<CloseIcon
						className='close-icon'
						onClick={deactivateModal}
					/>
				</div>
				<SelectorModal
					className='language-selector'
					selection={selectedLanguageCode}
					selectionList={this.getSelectionList(selectedLanguageCode)}
					onSelectionChange={this.changeLanguage}
					filterPredicate={filterPredicateFactory()}
					deactivateModal={deactivateModal}
					// @ts-expect-error TS(2769): No overload matches this call.
					useAnchorTag={true}
				/>
			</LanguageSelectorStyled>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const languageMap = state?.languageStore?.languages || {};
	const { query, pathname, asPath } = ownProps.router;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const params = location.query;
	const pageData = getPageDataFromLocation(
		{
			categoriesStore: state?.categoriesStore,
			collectionsStore: state?.collectionsStore,
			productStore: state?.productStore,
			languageStore: { languages: languageMap },
		},
		location,
		ownProps.zState,
	);
	const urlSlugsLanguageMap = pageData && pageData?.urlSlugs;
	const host = getHost(state);

	return {
		urlSlugsLanguageMap,
		languageMap,
		paramLang: params.lang,
		languageCode: getCurrentLanguageCode(state),
		routeLanguageCode: getPathLanguageCode(asPath),
		location,
		host,
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	onLanguageChange: (paramLang: any) => {
		dispatch(changeLanguage({ code: paramLang }));
	},
});

const LanguageSelectorWithIntl = (
	props: Omit<LanguageSelectorElementsProps, 'intl'>,
) => {
	const intl = useIntlAdapter();
	return <LanguageSelectorElements {...props} intl={intl} />;
};

const ConnectedLanguageSelector = connect(
	mapStateToProps,
	mapDispatchToProps,
)(LanguageSelectorWithIntl);

const LanguageSelector = withCookies(
	withRouter(
		withZustandStore(ConnectedLanguageSelector, {
			selector: selectCityLookupContext,
		}),
	),
);

export default LanguageSelector;
