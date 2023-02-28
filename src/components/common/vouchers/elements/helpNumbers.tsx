import { HEADOUT_HELP_NUMBERS } from 'Constants/constants';
import { COUNTRY_CODES } from 'Utils/vouchers/voucherUtils';
import styled from 'styled-components';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { getFontDetailsByLabel } from '@headout/aer';

export const HelpNumbersParagraph = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	color: ${colors.GREY_DS.G2};

	.helpPageLink {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
		color: ${colors.GREY_DS.G2};
		text-decoration: none !important;
	}
`;
export default function HelpNumbers({ experienceCountry, cardCountry }) {
	const isAUS =
		experienceCountry == COUNTRY_CODES.AUS ||
		cardCountry == COUNTRY_CODES.AUS;
	const isUAE =
		experienceCountry == COUNTRY_CODES.UAE ||
		cardCountry == COUNTRY_CODES.UAE;
	const isFR =
		experienceCountry == COUNTRY_CODES.FRANCE ||
		cardCountry == COUNTRY_CODES.FRANCE;
	const isES =
		experienceCountry == COUNTRY_CODES.SPAIN ||
		cardCountry == COUNTRY_CODES.SPAIN;
	const isUK =
		experienceCountry == COUNTRY_CODES.UK ||
		cardCountry == COUNTRY_CODES.UK ||
		(!isAUS && !isUAE && !isFR && !isES);

	return (
		<div>
			{isAUS && (
				<HelpNumbersParagraph>
					Australia{' '}
					<a
						className='helpPageLink'
						href={`tel:${HEADOUT_HELP_NUMBERS.AUS}`}
					>
						{HEADOUT_HELP_NUMBERS.AUS}
					</a>
				</HelpNumbersParagraph>
			)}
			{isUAE && (
				<HelpNumbersParagraph>
					UAE{' '}
					<a
						className='helpPageLink'
						href={`tel:${HEADOUT_HELP_NUMBERS.UAE}`}
					>
						{HEADOUT_HELP_NUMBERS.UAE}
					</a>
				</HelpNumbersParagraph>
			)}
			{isES && (
				<HelpNumbersParagraph>
					Spain{' '}
					<a
						className='helpPageLink'
						href={`tel:${HEADOUT_HELP_NUMBERS.ES}`}
					>
						{HEADOUT_HELP_NUMBERS.ES}
					</a>
				</HelpNumbersParagraph>
			)}
			{isFR && (
				<HelpNumbersParagraph>
					France{' '}
					<a
						className='helpPageLink'
						href={`tel:${HEADOUT_HELP_NUMBERS.FR}`}
					>
						{HEADOUT_HELP_NUMBERS.FR}
					</a>
				</HelpNumbersParagraph>
			)}
			{isUK && (
				<HelpNumbersParagraph>
					United Kingdom{' '}
					<a
						className='helpPageLink'
						href={`tel:${HEADOUT_HELP_NUMBERS.UK}`}
					>
						{HEADOUT_HELP_NUMBERS.UK}
					</a>
				</HelpNumbersParagraph>
			)}
			<HelpNumbersParagraph>
				United States{' '}
				<a
					className='helpPageLink'
					href={`tel:${HEADOUT_HELP_NUMBERS.USA}`}
				>
					{HEADOUT_HELP_NUMBERS.USA}
				</a>
			</HelpNumbersParagraph>
		</div>
	);
}
