import React from 'react';

import { Box, Text } from '@headout/eevee';

import LinkCTA from 'Components/common/linkCTA';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	COMPANY_DETAILS,
	LEGAL_ENTITY_REGIONS,
	LEGAL_INFO_FIELDS,
	LEGAL_NOTICE_FIELDS,
} from 'Constants/constants';

import Conditional from '../conditional';

import { styles } from './styles';

type TLegalListValueProps = {
	value: string | string[];
	isArray?: boolean;
	isLink?: boolean;
};

type TLegalRegionProps = {
	region?: 'EU' | 'UK' | 'AUS' | 'ROW';
};

const LegalListValue: React.FC<TLegalListValueProps> = ({
	value,
	isArray,
	isLink,
}) => {
	if (isLink) {
		return (
			<LinkCTA
				as='anchor'
				target='_blank'
				href={`mailto:${value as string}`}
				text={value as string}
				size='large'
				linkType='primary'
			/>
		);
	}

	if (isArray) {
		return (
			<Box>
				{(value as string[]).map((line, idx) => (
					<Text key={idx} className={styles.contentListItemValue}>
						{line}
					</Text>
				))}
			</Box>
		);
	}

	return (
		<Text className={styles.contentListItemValue}>{value as string}</Text>
	);
};

const CompanyDetailsContent = ({ region = 'ROW' }: TLegalRegionProps) => {
	const intl = useIntlAdapter();

	return (
		<Box className={styles.pageWrapper}>
			<Conditional if={region === 'ROW'}>
				<Text as='h1' className={styles.pageTitle}>
					{intl.t('COMPANY_DETAILS_CONTENT.title')}
				</Text>
			</Conditional>

			<Conditional if={region !== 'ROW'}>
				<Text className={styles.sectionTitle}>
					{LEGAL_ENTITY_REGIONS[region]}
				</Text>
			</Conditional>

			<Box className={styles.section}>
				<Text as='h2' className={styles.sectionTitle}>
					{intl.t('COMPANY_DETAILS_CONTENT.LEGAL_INFO.title')}
				</Text>
				<Box className={styles.contentListWrapper}>
					{LEGAL_INFO_FIELDS.map(({ key, isArray }) => (
						<Conditional
							if={
								COMPANY_DETAILS[region].LEGAL_INFO[key].length >
								0
							}
							key={key}
						>
							<Box className={styles.contentListItem}>
								<Text className={styles.contentListItemKey}>
									{intl.t(
										`COMPANY_DETAILS_CONTENT.LEGAL_INFO.${key}`,
									)}
								</Text>
								<LegalListValue
									value={
										COMPANY_DETAILS[region].LEGAL_INFO[key]
									}
									isArray={isArray}
								/>
							</Box>
						</Conditional>
					))}
				</Box>
			</Box>

			<Box className={styles.section}>
				<Text as='h2' className={styles.sectionTitle}>
					{intl.t('COMPANY_DETAILS_CONTENT.LEGAL_NOTICE.title')}
				</Text>
				<Box className={styles.contentListWrapper}>
					<Text className={styles.content}>
						{intl.t('COMPANY_DETAILS_CONTENT.LEGAL_NOTICE.content')}
					</Text>
					{LEGAL_NOTICE_FIELDS.map(({ key, isLink, isArray }) => (
						<Box key={key} className={styles.contentListItem}>
							<Text className={styles.contentListItemKey}>
								{intl.t(
									`COMPANY_DETAILS_CONTENT.LEGAL_NOTICE.${key}`,
								)}
							</Text>
							<LegalListValue
								value={
									COMPANY_DETAILS[region].LEGAL_NOTICE[key]
								}
								isLink={isLink}
								isArray={isArray}
							/>
						</Box>
					))}
				</Box>
			</Box>
			<Conditional if={region === 'ROW'}>
				<Box className={styles.section}>
					<Text as='h2' className={styles.sectionTitle}>
						{intl.t('COMPANY_DETAILS_CONTENT.ODR.title')}
					</Text>
					<Text className={styles.content}>
						{intl.t('COMPANY_DETAILS_CONTENT.ODR.content')}
					</Text>
					<LinkCTA
						as='anchor'
						target='_blank'
						href={COMPANY_DETAILS.ODR_LINK}
						text={COMPANY_DETAILS.ODR_LINK}
						linkType='primary'
						heavy
					/>
				</Box>
			</Conditional>
			<Conditional if={region === 'ROW'}>
				<Box className={styles.section}>
					<Text as='h2' className={styles.sectionTitle}>
						{intl.t('COMPANY_DETAILS_CONTENT.DSA.title')}
					</Text>
					<Text className={styles.content}>
						{intl.t('COMPANY_DETAILS_CONTENT.DSA.content')}
					</Text>
					<Text className={styles.content}>
						{intl.t('COMPANY_DETAILS_CONTENT.DSA.asOf')}
					</Text>
				</Box>
			</Conditional>
		</Box>
	);
};

export default CompanyDetailsContent;
