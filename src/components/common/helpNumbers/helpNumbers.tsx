import { Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { COUNTRY_CODES } from 'Components/common/vouchers/voucher/interface';

import { HEADOUT_HELP_NUMBERS } from 'Constants/constants';

export default function HelpNumbers({ experienceCountry, cardCountry }: any) {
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
	const isSG =
		experienceCountry == COUNTRY_CODES.SINGAPORE ||
		cardCountry == COUNTRY_CODES.SINGAPORE;
	const isMY =
		experienceCountry == COUNTRY_CODES.MALAYSIA ||
		cardCountry == COUNTRY_CODES.MALAYSIA;
	const isPL =
		experienceCountry == COUNTRY_CODES.POLAND ||
		cardCountry == COUNTRY_CODES.POLAND;
	const isIT =
		experienceCountry == COUNTRY_CODES.ITALY ||
		cardCountry == COUNTRY_CODES.ITALY;
	const isPT =
		experienceCountry == COUNTRY_CODES.PORTUGAL ||
		cardCountry == COUNTRY_CODES.PORTUGAL;
	const isUK =
		experienceCountry == COUNTRY_CODES.UK ||
		cardCountry == COUNTRY_CODES.UK ||
		(!isAUS && !isUAE && !isFR && !isES);

	return (
		<div>
			{isAUS && (
				<HelpNumbersParagraph>
					Australia <PhoneNumber number={HEADOUT_HELP_NUMBERS.AUS} />
				</HelpNumbersParagraph>
			)}
			{isUAE && (
				<HelpNumbersParagraph>
					UAE <PhoneNumber number={HEADOUT_HELP_NUMBERS.UAE} />
				</HelpNumbersParagraph>
			)}
			{isES && (
				<HelpNumbersParagraph>
					Spain <PhoneNumber number={HEADOUT_HELP_NUMBERS.ES} />
				</HelpNumbersParagraph>
			)}
			{isSG && (
				<HelpNumbersParagraph>
					Singapore <PhoneNumber number={HEADOUT_HELP_NUMBERS.SG} />
				</HelpNumbersParagraph>
			)}
			{isMY && (
				<HelpNumbersParagraph>
					Malaysia <PhoneNumber number={HEADOUT_HELP_NUMBERS.MY} />
				</HelpNumbersParagraph>
			)}
			{isPL && (
				<HelpNumbersParagraph>
					Poland <PhoneNumber number={HEADOUT_HELP_NUMBERS.PL} />
				</HelpNumbersParagraph>
			)}
			{isFR && (
				<HelpNumbersParagraph>
					France <PhoneNumber number={HEADOUT_HELP_NUMBERS.FR} />
				</HelpNumbersParagraph>
			)}
			{isUK && (
				<HelpNumbersParagraph>
					United Kingdom{' '}
					<PhoneNumber number={HEADOUT_HELP_NUMBERS.UK} />
				</HelpNumbersParagraph>
			)}
			{isIT && (
				<HelpNumbersParagraph>
					Italy <PhoneNumber number={HEADOUT_HELP_NUMBERS.IT} />
				</HelpNumbersParagraph>
			)}
			{isPT && (
				<HelpNumbersParagraph>
					Portugal <PhoneNumber number={HEADOUT_HELP_NUMBERS.PT} />
				</HelpNumbersParagraph>
			)}
			<HelpNumbersParagraph>
				United States <PhoneNumber number={HEADOUT_HELP_NUMBERS.USA} />
			</HelpNumbersParagraph>
		</div>
	);
}

const HelpNumbersParagraph = ({ children }: { children: React.ReactNode }) => (
	<Text
		textStyle={'Semantics/Para/Regular'}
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
			color: '{colors.semantic.text.grey.2} !important',
			textDecoration: 'none !important',
			fontSize: '14px',
		})}
		href={`tel:${number}`}
	>
		{number}
	</a>
);
