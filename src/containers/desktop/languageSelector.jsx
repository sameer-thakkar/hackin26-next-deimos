import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import enhanceWithClickOutside from 'Components/common/outsideClickHoc';

/* Utilities */
import { getApiString } from 'Utils/urlUtils';
import { getPageDataFromLocation } from 'Utils/appUtils';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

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

	&:hover {
		background: ${colors.GREY['F8']};
	}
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
						<StyledSpan className='text-element'>
							{displayName}
						</StyledSpan>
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
