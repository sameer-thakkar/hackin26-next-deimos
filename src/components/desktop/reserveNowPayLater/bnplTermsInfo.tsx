import classNames from 'classnames';

import { Box, Button, Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import {
	buttonContainerStyles,
	cancellationLayoutStyle,
} from 'Components/common/flexibleCancellation/flexibleCancellationInfo/style';
import LinkCTA from 'Components/common/linkCTA';

import { WalletLarge } from 'Assets/svg/rnpl';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

const sectionLayout = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.8',
	marginBottom: 'space.16',
});

const introTextLayout = css({
	padding: 'space.12',
	backgroundColor: 'core.blue.50',
	borderRadius: '8px',
	border: '1px solid',
	borderColor: 'core.blue.100',
	marginBottom: 'space.16',
});

const bnplListStyles = css({
	paddingLeft: '1.25rem',
	paddingRight: '0.5rem',
	marginBottom: 'space.12',

	'& li': {
		listStyleType: 'disc',
		textStyle: 'para.regular',
		marginBottom: 'space.4',

		_marker: {
			fontSize: '0.75em',
			color: 'core.blue.600',
		},
	},

	'@media (min-width: 768px)': {
		paddingRight: 'unset',

		'& li': {
			textStyle: 'para.medium',
		},
	},
});

type TBnplTermsInfoProps = {
	onRequestClose?: () => void;
};

const inlineLinkStyles = css({
	display: 'inline-block',
});

const mobileContentStyles = css({
	paddingBottom: '100px',

	'@media (min-width: 768px)': {
		paddingBottom: 'unset',
	},
});

type TBnplTermsSection = {
	TITLE: string;
	CONTENT?: string;
	SUB_POINTS?: string[];
};

const BnplIntroWithTermsLinks = () => {
	const intl = useIntlAdapter();
	const template = intl.t('RESERVE_NOW_PAY_LATER.BNPL_TERMS_CONTENT.INTRO');
	const [beforeFirst, afterFirst] = template.split('{0}');
	const [between, afterSecond] = afterFirst.split('{1}');

	return (
		<>
			{beforeFirst}
			<TermsOfUseLink />
			{between}
			<TermsOfUseLink />
			{afterSecond}
		</>
	);
};

export const BnplTermsInfo = ({ onRequestClose }: TBnplTermsInfoProps) => {
	const intl = useIntlAdapter();
	const sections = intl.getMessage<TBnplTermsSection[]>(
		'RESERVE_NOW_PAY_LATER.BNPL_TERMS_CONTENT.SECTIONS',
	);

	return (
		<Box
			as='div'
			className={classNames(cancellationLayoutStyle, mobileContentStyles)}
		>
			<WalletLarge />

			<Text
				textStyle='heading.medium'
				marginBottom='space.16'
				marginTop='-space.8'
				data-qa-marker='rnpl-bnpl-terms-info-title'
			>
				{intl.t('RESERVE_NOW_PAY_LATER.BNPL_TERMS_CONTENT.TITLE')}
			</Text>

			{/* Introduction */}
			<Box as='div' className={introTextLayout}>
				<Text textStyle='para.medium' color='core.grey.800'>
					<BnplIntroWithTermsLinks />
				</Text>
			</Box>

			{/* Sections */}
			{sections.map((section, index) => (
				<Box
					as='div'
					key={`${section.TITLE}_${index}`}
					className={sectionLayout}
				>
					<Text textStyle='heading.small' color='core.oceanblue.900'>
						{section.TITLE}
					</Text>
					{section.CONTENT && (
						<Text textStyle='para.medium' color='core.grey.700'>
							{section.CONTENT}
						</Text>
					)}
					{section.SUB_POINTS &&
						Array.isArray(section.SUB_POINTS) && (
							<ul className={bnplListStyles}>
								{section.SUB_POINTS.map(
									(point: string, pointIndex: number) => (
										<li
											key={`${section.TITLE}_${pointIndex}`}
										>
											{point}
										</li>
									),
								)}
							</ul>
						)}
				</Box>
			))}

			<Box
				as='div'
				className={classNames(buttonContainerStyles, buttonStyles)}
			>
				<Button
					variant='primary'
					size='medium'
					as='button'
					primaryText={intl.t('OKAY')}
					btnType='black'
					onClick={onRequestClose}
				/>
			</Box>
		</Box>
	);
};

const buttonStyles = css({
	boxShadow: 'none',
});

const TermsOfUseLink = () => {
	const intl = useIntlAdapter();
	return (
		<LinkCTA
			as='button'
			onClick={() => window.open('/terms-of-use/', '_blank')}
			text={intl.t(
				'RESERVE_NOW_PAY_LATER.BNPL_TERMS_CONTENT.TERMS_OF_USE',
			)}
			linkType='oceanblue'
			className={inlineLinkStyles}
		/>
	);
};
