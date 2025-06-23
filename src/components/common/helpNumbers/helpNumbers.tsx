import { Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { COUNTRY_CODES } from 'Components/common/vouchers/voucher/interface';

import { HEADOUT_HELP_NUMBERS } from 'Constants/constants';
import { strings } from 'Constants/strings';

export default function HelpNumbers({ experienceCountry, cardCountry }: any) {
	const experienceCountryCode = getCountryCodeFromCountry(experienceCountry);
	const isAUS =
		experienceCountryCode == COUNTRY_CODES.AUS ||
		cardCountry == COUNTRY_CODES.AUS;
	const isUAE =
		experienceCountryCode == COUNTRY_CODES.UAE ||
		cardCountry == COUNTRY_CODES.UAE;
	const isFR =
		experienceCountryCode == COUNTRY_CODES.FRANCE ||
		cardCountry == COUNTRY_CODES.FRANCE;
	const isES =
		experienceCountryCode == COUNTRY_CODES.SPAIN ||
		cardCountry == COUNTRY_CODES.SPAIN;
	const isSG =
		experienceCountryCode == COUNTRY_CODES.SINGAPORE ||
		cardCountry == COUNTRY_CODES.SINGAPORE;
	const isMY =
		experienceCountryCode == COUNTRY_CODES.MALAYSIA ||
		cardCountry == COUNTRY_CODES.MALAYSIA;
	const isPL =
		experienceCountryCode == COUNTRY_CODES.POLAND ||
		cardCountry == COUNTRY_CODES.POLAND;
	const isIT =
		experienceCountryCode == COUNTRY_CODES.ITALY ||
		cardCountry == COUNTRY_CODES.ITALY;
	const isPT =
		experienceCountryCode == COUNTRY_CODES.PORTUGAL ||
		cardCountry == COUNTRY_CODES.PORTUGAL;
	const isDE =
		experienceCountryCode == COUNTRY_CODES.GERMANY ||
		cardCountry == COUNTRY_CODES.GERMANY;
	const isUK =
		experienceCountryCode == COUNTRY_CODES.UK ||
		cardCountry == COUNTRY_CODES.UK ||
		(!isAUS && !isUAE && !isFR && !isES && !isDE);

	return (
		<div>
			{isAUS && (
				<HelpNumbersParagraph>
					{strings.COUNTRIES.AUSTRALIA}{' '}
					<PhoneNumber number={HEADOUT_HELP_NUMBERS.AUS} />
				</HelpNumbersParagraph>
			)}
			{isUAE && (
				<HelpNumbersParagraph>
					{strings.COUNTRIES.UAE}{' '}
					<PhoneNumber number={HEADOUT_HELP_NUMBERS.UAE} />
				</HelpNumbersParagraph>
			)}
			{isES && (
				<HelpNumbersParagraph>
					{strings.COUNTRIES.SPAIN}{' '}
					<PhoneNumber number={HEADOUT_HELP_NUMBERS.ES} />
				</HelpNumbersParagraph>
			)}
			{isSG && (
				<HelpNumbersParagraph>
					{strings.COUNTRIES.SINGAPORE}{' '}
					<PhoneNumber number={HEADOUT_HELP_NUMBERS.SG} />
				</HelpNumbersParagraph>
			)}
			{isUK && (
				<HelpNumbersParagraph>
					{strings.COUNTRIES.UNITED_KINGDOM}{' '}
					<PhoneNumber number={HEADOUT_HELP_NUMBERS.UK} />
				</HelpNumbersParagraph>
			)}
			{isIT && (
				<HelpNumbersParagraph>
					{strings.COUNTRIES.ITALY}{' '}
					<PhoneNumber number={HEADOUT_HELP_NUMBERS.IT} />
				</HelpNumbersParagraph>
			)}
			{isDE && (
				<HelpNumbersParagraph>
					{strings.COUNTRIES.GERMANY}{' '}
					<PhoneNumber number={HEADOUT_HELP_NUMBERS.DE} />
				</HelpNumbersParagraph>
			)}
			<HelpNumbersParagraph>
				{strings.COUNTRIES.UNITED_STATES}{' '}
				<PhoneNumber number={HEADOUT_HELP_NUMBERS.USA} />
			</HelpNumbersParagraph>
		</div>
	);
}

const HelpNumbersParagraph = ({ children }: { children: React.ReactNode }) => (
	<Text
		textStyle={'para.regular'}
		color={'semantic.text.grey.2'}
		css={{
			fontSize: '14px',
			'& .helpPageLink': {
				color: 'token(colors.semantic.text.grey.2)',
				textDecoration: 'none !important',
				fontSize: '14px',
			},
		}}
	>
		{children}
	</Text>
);

const PhoneNumber = ({ number }: { number: string }) => (
	<a
		className={css({
			fontSize: '14px',
		})}
		href={`tel:${number}`}
	>
		{number}
	</a>
);

/**
 * Converts a country name to its corresponding country code using the COUNTRY_CODES enum
 *
 * @param country - The country name to convert (case insensitive)
 * @returns The corresponding country code from COUNTRY_CODES enum, or undefined if not found
 *
 * Example:
 * getCountryCodeFromCountry('usa') => 'US'
 * getCountryCodeFromCountry('FRANCE') => 'FR'
 * getCountryCodeFromCountry('invalid') => undefined
 */
const getCountryCodeFromCountry = (country: string) => {
	// Convert country to uppercase to match enum keys and handle case-insensitive lookup
	return COUNTRY_CODES[country?.toUpperCase() as keyof typeof COUNTRY_CODES];
};
