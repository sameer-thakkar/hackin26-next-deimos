import React from 'react';

import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';

import { strings } from 'Constants/strings';

import {
	pageHeading,
	policyItem,
	policyList,
	policySectionStyles,
	sectionHeading,
	tableCellStyles,
	tableHeaderStyles,
	tableRowStyles,
	tableStyles,
} from './styles';

export const title = 'Privacy Policy';
export const canonicalUrl = `${getBaseUrl()}/privacy-policy/`;
export const isIndexed = true;

export interface ContentItem {
	text: string;
	tableData?: {
		headers: string[];
		rows: Array<string[]>;
	};
	subItems?: Array<{
		text: string;
		bulletPoints?: Array<string>;
	}>;
}

export interface PrivacyPolicySection {
	title: string;
	content: Array<{
		type: 'paragraph' | 'list' | 'table';
		items: Array<ContentItem>;
		tableData?: {
			headers: string[];
			rows: Array<string[]>;
		};
	}>;
}

export interface PrivacyPolicyData {
	lastUpdated: string;
	title: string;
	sections: PrivacyPolicySection[];
}

export const PrivacyPolicy = () => {
	const renderTable = (tableData: {
		headers: string[];
		rows: Array<string[]>;
	}) => {
		return (
			<div className='table-container'>
				<table className={tableStyles}>
					<thead>
						<tr>
							{tableData.headers.map((header, headerIndex) => (
								<th
									key={headerIndex}
									className={tableHeaderStyles}
								>
									{header}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{tableData.rows.map((row, rowIndex) => (
							<tr key={rowIndex} className={tableRowStyles}>
								{row.map((cell, cellIndex) => (
									<td
										key={cellIndex}
										className={tableCellStyles}
									>
										{cell}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		);
	};

	const renderParagraph = (
		content: { items: Array<ContentItem> },
		index: number,
	) => {
		return (
			<p key={index} className={policyItem}>
				{content.items[0].text}
			</p>
		);
	};

	const renderBulletPoints = (bulletPoints: Array<string>) => {
		return (
			<ul>
				{bulletPoints.map((bullet, bulletIndex) => (
					<li key={bulletIndex} className={policyItem}>
						{bullet}
					</li>
				))}
			</ul>
		);
	};

	const renderSubItems = (
		subItems: Array<{ text: string; bulletPoints?: Array<string> }>,
	) => {
		return (
			<ol>
				{subItems.map((subItem, subItemIndex) => (
					<li key={subItemIndex} className={policyItem}>
						{subItem.text}
						{subItem.bulletPoints &&
							renderBulletPoints(subItem.bulletPoints)}
					</li>
				))}
			</ol>
		);
	};

	const renderList = (
		content: { items: Array<ContentItem> },
		index: number,
	) => {
		return (
			<ol key={index}>
				{content.items.map((item, itemIndex) => (
					<li key={itemIndex} className={policyItem}>
						{item.text}
						{item.tableData && renderTable(item.tableData)}
						{item.subItems && renderSubItems(item.subItems)}
					</li>
				))}
			</ol>
		);
	};

	const renderStandaloneTable = (
		content: {
			tableData?: {
				headers: string[];
				rows: Array<string[]>;
			};
		},
		index: number,
	) => {
		if (!content.tableData) return null;
		return (
			<div key={index} className='table-container'>
				{renderTable(content.tableData)}
			</div>
		);
	};

	const renderContentBlock = (contentBlock: any, contentIndex: number) => {
		switch (contentBlock.type) {
			case 'paragraph':
				return renderParagraph(contentBlock, contentIndex);
			case 'list':
				return renderList(contentBlock, contentIndex);
			case 'table':
				return renderStandaloneTable(contentBlock, contentIndex);
			default:
				return null;
		}
	};

	return (
		<>
			<HelmetUtilities
				// @ts-expect-error TS(2322): Type '{ isNoIndex: boolean; title: string; canonic... Remove this comment to see the full error message
				isNoIndex={!isIndexed}
				title={title}
				canonicalUrl={canonicalUrl}
			/>
			<div className='core-column-container core-content-container-pad core-container-content-pad-mobile privacy-page'>
				<h1
					data-qa-marker={'privacy-policy-heading'}
					className={pageHeading}
				>
					{strings.PRIVACY_POLICY_CONTENT.title}
				</h1>
				<p>
					<b>{strings.LAST_UPDATED}:</b>{' '}
					{strings.PRIVACY_POLICY_CONTENT.lastUpdated}
				</p>
				<ol
					className={policyList}
					data-qa-marker={'privacy-policy-content'}
				>
					{strings.PRIVACY_POLICY_CONTENT.sections.map(
						(
							section: PrivacyPolicySection,
							sectionIndex: number,
						) => (
							<li
								key={sectionIndex}
								className={policySectionStyles}
							>
								<h2 className={sectionHeading}>
									{section.title}
								</h2>
								{section.content.map(
									(contentBlock, contentIndex) =>
										renderContentBlock(
											contentBlock,
											contentIndex,
										),
								)}
							</li>
						),
					)}
				</ol>
			</div>
		</>
	);
};

export default PrivacyPolicy;
