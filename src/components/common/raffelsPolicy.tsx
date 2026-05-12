import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import {
	StyledTermsList,
	StyledTermsSectionTitle,
} from 'Containers/common/termsOfUsePage';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

type Section = {
	title: string;
	items: (string | { text: string; subItems: string[] })[];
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

const RaffleTerms = () => {
	const intl = useIntlAdapter();
	return (
		<PageWrapper className='core-column-container core-content-container-pad core-container-content-pad-mobile terms-page'>
			<h1 className='compliance-page-heading-1'>
				{intl.t('RAFFLE_TERMS.TITLE')}
			</h1>

			<p>
				<b>{intl.t('LAST_UPDATED')}:</b>{' '}
				{intl.t('RAFFLE_TERMS.LAST_UPDATED')}
			</p>

			<p>
				<b>{intl.t('RAFFLE_TERMS.DISCLAIMER')}</b>{' '}
				{intl.t('RAFFLE_TERMS.DISCLAIMER_NOTE')}
			</p>

			<br />

			<p>{intl.t('RAFFLE_TERMS.INTRODUCTION')}</p>

			<StyledTermsList>
				{intl
					.getMessage<Section[]>('RAFFLE_TERMS.SECTIONS')
					.map((section: Section, sectionIndex: number) => (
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
					))}
			</StyledTermsList>
		</PageWrapper>
	);
};

export default RaffleTerms;
