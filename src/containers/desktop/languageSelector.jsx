import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Router from 'next/router';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import Conditional from 'Components/common/conditional';
import enhanceWithClickOutside from 'Components/common/outsideClickHoc';

/* Utilities */
import { getApiString } from 'Utils/urlUtils';
import { getPageDataFromLocation } from 'Utils/appUtils';
import { checkIfStudentDiscountPage } from 'Utils/gen';

/* Redux Store/Thunks */
import { changeLanguage } from 'Actions/language';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import { TickSvg } from 'Assets/commonSvgs';
import { LANGUAGE_SORT_ORDER } from 'Constants/constants';

const StyledSpan = styled.span`
	&.text-element {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}
`;

export const UIList = styled.ul`
	display: flex;
	flex-direction: column;
	background: ${colors.WHITE};
	width: 100%;
	height: 100%;
`;

export const ListItem = styled.li`
	padding: 1rem 1.6rem;
	display: flex;
	justify-content: space-between;
	align-items: center;

	&:hover {
		background: ${colors.GREY['F8']};
	}
	${({ $isActive }) =>
		$isActive &&
		`
			background: ${colors.GREY['F8']};
		`}
`;

export const Anchor = styled.a`
	cursor: pointer;
`;

class LanguageSelectorElements extends React.PureComponent {
	static propTypes = {
		languageMap: PropTypes.array,
		location: PropTypes.object,
		paramLang: PropTypes.string,
		onChange: PropTypes.func,
		currentPage: PropTypes.string,
	};

	getAllLanguages() {
		const {
			languageMap,
			paramLang,
			languageCode,
			supportedLanguages,
			onChangeLanguage,
			currentPage,
		} = this.props;

		const isStudentDiscountPage = checkIfStudentDiscountPage(currentPage);

		const onLanguageItemClick = ({ isFallback, languageCode, url }) => {
			onChangeLanguage({
				code: languageCode,
			});

			if (isFallback) Router.push(url);
		};

		const sortedLangCodes = Array.from(
			new Set([languageCode, ...LANGUAGE_SORT_ORDER]),
		);
		languageMap.sort(
			(aL, bL) =>
				sortedLangCodes.indexOf(aL.code) -
				sortedLangCodes.indexOf(bL.code),
		);

		return languageMap.map(language => {
			const { code, displayName } = language;
			const isFallback = !isStudentDiscountPage
				? !supportedLanguages?.includes(code?.toUpperCase?.())
				: false;
			const url = this.getLanguageUrl(paramLang, code);
			return (
				<ListItem
					onClick={() =>
						onLanguageItemClick({
							isFallback,
							url,
							languageCode: code,
						})
					}
					key={code}
					$isActive={code === languageCode}
				>
					<Anchor
						href={isFallback ? null : url}
						as={isFallback ? 'div' : 'a'}
						className='block core-language-link'
					>
						<StyledSpan className='text-element'>
							{displayName}
						</StyledSpan>
					</Anchor>
					<Conditional if={code === languageCode}>
						<TickSvg />
					</Conditional>
				</ListItem>
			);
		});
	}

	handleClickOutside = () => this.props.onCloseModal();

	getLanguageUrl(paramLang = 'en', code) {
		const { location, urlSlugsLanguageMap } = this.props;

		// If we have URl slug map, return URL Slug for particular language.
		// This is computed on backend
		if (urlSlugsLanguageMap) {
			return urlSlugsLanguageMap?.[getApiString(code)];
		}

		const pathHasEnglishLangToken = location.href.indexOf('/en/') > -1;
		if (paramLang === 'en' && code !== 'en' && !pathHasEnglishLangToken) {
			return `/${code}${location.asPath}`;
		}
		return `${location.asPath}`.replace(`/${paramLang}/`, `/${code}/`);
	}

	render() {
		return <UIList>{this.getAllLanguages()}</UIList>;
	}
}

const mapStateToProps = (state, ownProps) => {
	const { location } = ownProps;
	const languageMap = state?.languageStore?.languages;
	const pageData = getPageDataFromLocation(state, location);
	const currentPage = state?.page?.currentPage;

	return {
		urlSlugsLanguageMap: pageData?.urlSlugs,
		supportedLanguages: pageData?.supportedLanguages,
		languageMap,
		paramLang: ownProps.paramLang,
		currentPage,
	};
};

const mapDispatchToProps = {
	onChangeLanguage: changeLanguage,
};

const LanguageSelector = connect(
	mapStateToProps,
	mapDispatchToProps,
)(enhanceWithClickOutside(LanguageSelectorElements));

export default LanguageSelector;
