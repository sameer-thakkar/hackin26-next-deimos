import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';
import enhanceWithClickOutside from 'Components/common/outsideClickHoc';
import { getApiString } from 'Utils/urlUtils';
import { getPageDataFromLocation } from 'Utils/appUtils';

export const UIList = styled.ul`
	display: flex;
	flex-direction: column;
	background: ${colors.WHITE};
	width: 100%;
	height: 100%;
`;

export const ListItem = styled.li`
	&:hover {
		background: ${colors.GREY['F8']};
	}
	span.text-element{
		font-size: 14px;!important;
		font-family: ${fonts.AVENIR};
		font-weight: ${fonts.FONT_WEIGHT.NORMAL};
		color: ${colors.GREY['44']};
		line-height: 1.1428571429em !important;
	}
	padding: 1.0666666667em;
`;

class LanguageSelectorElements extends React.PureComponent {
	static propTypes = {
		languageMap: PropTypes.array,
		location: PropTypes.object,
		paramLang: PropTypes.string,
		onChange: PropTypes.func,
	};

	getAllLanguages() {
		const { languageMap, paramLang, languageCode } = this.props;
		return languageMap.valueSeq().map(language => {
			const { code, displayName } = language;
			const url = this.getLanguageUrl(paramLang, code);
			if (code === languageCode) return null;
			return (
				<ListItem key={code}>
					<a href={url} className='block core-language-link'>
						<span className='text-element'>{displayName}</span>
					</a>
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
			return urlSlugsLanguageMap.get(getApiString(code));
		}

		const pathHasEnglishLangToken = location.href.indexOf('/en/') > -1;
		if (paramLang === 'en' && code !== 'en' && !pathHasEnglishLangToken) {
			return `/${code}${location.href}`;
		}
		return `${location.href}`.replace(`/${paramLang}/`, `/${code}/`);
	}

	render() {
		return <UIList>{this.getAllLanguages()}</UIList>;
	}
}

const mapStateToProps = (state, ownProps) => {
	const { location } = ownProps;
	const languageMap = state.getIn(['languageStore', 'languages']);
	const pageData = getPageDataFromLocation(state, location);
	const urlSlugsLanguageMap = pageData && pageData.get('urlSlugs');

	return {
		urlSlugsLanguageMap,
		languageMap,
		paramLang: ownProps.paramLang,
	};
};

const LanguageSelector = connect(
	mapStateToProps,
	null,
)(enhanceWithClickOutside(LanguageSelectorElements));

export default LanguageSelector;
