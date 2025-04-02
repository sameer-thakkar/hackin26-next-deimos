import { useEffect } from 'react';
import { connect } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

import { getBaseUrl } from 'Utils/urlUtils';

import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

export type Section = {
	title: string;
	items: (string | { text: string; subItems: string[] })[];
};

export type TermsContent = {
	lastUpdated: string;
	introduction: string;
	sections: Section[];
};

export type TermsOfUseElementsProps = {
	onMountDispatch?: (...args: any[]) => any;
};

const PageWrapper = styled.div`
	p {
		margin: 0.625rem 0;
	}

	p,
	p:not(.block):not(sup) {
		font-size: 0.875rem;
		line-height: 1.6;
	}

	@media (min-width: 768px) {
		p:not(.block):not(sup) {
			font-size: 0.9375rem;
			line-height: 1.4;
			text-decoration: none;
		}
	}
`;

export const StyledTermsList = styled.ol`
	margin-left: 0.625rem;
	padding-left: 0.9375rem;
	list-style-type: none;
	counter-reset: item;

	a {
		color: ${COLORS.TEXT.BEACH};
	}

	& > li {
		display: table;
		font-weight: bold;
		margin-bottom: 1.25rem;
		counter-increment: item;
	}

	& > li:before {
		content: counters(item, '.') '. ';
		display: table-cell;
		padding-right: 0.5625rem;
	}

	& > li > ol {
		counter-reset: item;
	}

	& > li > ol > li {
		font-weight: normal;
		margin-bottom: 0.5625rem;
		counter-increment: item;
		display: table;

		ol {
			list-style-type: lower-roman;
			padding-left: 0.625rem;
		}
	}

	& > li > ol > li:before {
		content: counters(item, '.') ' ';
		display: table-cell;
		padding-right: 0.5625rem;
	}
`;

export const StyledTermsSectionTitle = styled.div`
	font-size: 1.125rem;
	padding-top: 1.125rem;
	margin-bottom: 0.45rem;
`;

const TermsOfUseElements = (props: TermsOfUseElementsProps) => {
	useEffect(() => {
		props.onMountDispatch?.();
	}, [props]);

	return (
		<PageWrapper className='core-column-container core-content-container-pad core-container-content-pad-mobile terms-page'>
			<h1 className='compliance-page-heading-1'>
				{strings.TERMS_OF_USE_CONTENT.title}
			</h1>
			<p>
				<b>{strings.LAST_UPDATED}:</b>{' '}
				{strings.TERMS_OF_USE_CONTENT.lastUpdated}
			</p>

			<p>{strings.TERMS_OF_USE_CONTENT.introduction}</p>

			<StyledTermsList>
				{strings.TERMS_OF_USE_CONTENT.sections.map(
					(section: Section, sectionIndex: number) => (
						<li key={section.title}>
							<StyledTermsSectionTitle>
								{section.title}
							</StyledTermsSectionTitle>

							<ol>
								{section.items.map((item, itemIndex) => (
									<li key={`${sectionIndex}-${itemIndex}`}>
										{typeof item === 'string' ? (
											item
										) : (
											<>
												{item.text}
												<ol>
													{item.subItems.map(
														(
															subItem: string,
															subIndex: number,
														) => (
															<li
																key={`${sectionIndex}-${itemIndex}-${subIndex}`}
															>
																{subItem}
															</li>
														),
													)}
												</ol>
											</>
										)}
									</li>
								))}
							</ol>
						</li>
					),
				)}
			</StyledTermsList>
		</PageWrapper>
	);
};

const mapDispatchToProps = (dispatch: any) => ({
	onMountDispatch() {
		dispatch(changePage(PAGE_TYPE.TERMS_OF_USE));
	},
});

const getTitle = () => 'Terms of Use';

const getCanonicalUrl = () => `${getBaseUrl()}/terms-of-use`;

const isNoIndex = () => false;

const connectTermsOfUsePage = connect(null, mapDispatchToProps);

const createTermsOfUsePage = (comp: any) => connectTermsOfUsePage(comp);

const TermsOfUsePage = createTermsOfUsePage(TermsOfUseElements);

TermsOfUsePage.getTitle = getTitle;

TermsOfUsePage.getCanonicalUrl = getCanonicalUrl;

TermsOfUsePage.isNoIndex = isNoIndex;

export default TermsOfUsePage;
